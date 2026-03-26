import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';
import { Payment } from '../payments/schemas/payment.schema';
import { Borrower } from '../borrowers/schemas/borrower.schema';

@Injectable()
export class IntelligenceService {
  constructor(
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<any>,
    @InjectModel(Borrower.name) private borrowerModel: Model<any>,
  ) {}

  /**
   * Full intelligence dashboard — all insights in one call
   */
  async getAll() {
    const [mostActive, highRisk, topProfit, closingSoon, likelyDefaults, summary] = await Promise.all([
      this.getMostActiveBorrowers(),
      this.getHighRiskLoans(),
      this.getTopProfitLoans(),
      this.getLoansClosingSoon(),
      this.getLikelyDefaults(),
      this.getSummaryStats(),
    ]);

    return { summary, mostActive, highRisk, topProfit, closingSoon, likelyDefaults };
  }

  /**
   * Summary stats for the intelligence header
   */
  async getSummaryStats() {
    const activeLoans = await this.loanModel.countDocuments({ status: { $in: ['Active', 'Overdue'] } } as any);
    const allActive = await this.loanModel.find({ status: { $in: ['Active', 'Overdue'] } } as any).lean().exec();
    const totalOutstanding = allActive.reduce((s, l) => s + (l.balance || 0), 0);

    // Avg collection rate
    const allPayments = await this.paymentModel.find().lean().exec();
    const totalPaid = allPayments.reduce((s: number, p: any) => s + (p.amount || 0), 0);
    const totalPayable = allActive.reduce((s, l) => s + (l.totalPayable || 0), 0);
    const avgCollectionRate = totalPayable > 0 ? Math.round((totalPaid / totalPayable) * 100) : 0;

    // At risk — loans overdue or with high missed payments
    const today = new Date();
    const atRiskLoans = allActive.filter(l => {
      const endDate = new Date(l.endDate);
      return endDate < today || l.status === 'Overdue';
    });
    const atRiskAmount = atRiskLoans.reduce((s, l) => s + (l.balance || 0), 0);
    const atRiskPercent = totalOutstanding > 0 ? Math.round((atRiskAmount / totalOutstanding) * 100) : 0;

    return {
      totalActiveLoans: activeLoans,
      totalOutstanding,
      avgCollectionRate: Math.min(100, avgCollectionRate),
      atRiskAmount,
      atRiskPercent,
    };
  }

  /**
   * Top 5 most active borrowers by loan count and volume
   */
  async getMostActiveBorrowers() {
    const borrowers = await this.borrowerModel.find({ status: 'Active' }).lean().exec();
    const result: any[] = [];

    for (const b of borrowers) {
      const loans = await this.loanModel.find({ borrower: (b as any)._id } as any).lean().exec();
      if (loans.length === 0) continue;

      const activeLoans = loans.filter(l => l.status === 'Active' || l.status === 'Overdue').length;
      const totalBorrowed = loans.reduce((s, l) => s + (l.loanAmount || 0), 0);

      const payments = await this.paymentModel.find({ borrower: (b as any)._id } as any).lean().exec();
      const totalPaid = payments.reduce((s: number, p: any) => s + (p.amount || 0), 0);

      // On-time rate — simplified: paid / total payable for active loans
      const totalPayable = loans.reduce((s, l) => s + (l.totalPayable || 0), 0);
      const onTimeRate = totalPayable > 0 ? Math.min(100, Math.round((totalPaid / totalPayable) * 100)) : 0;

      result.push({
        _id: (b as any)._id,
        name: b.fullName,
        area: b.city || b.area || '',
        totalLoans: loans.length,
        activeLoans,
        totalBorrowed,
        totalPaid,
        onTimeRate,
      });
    }

    return result
      .sort((a, b) => b.totalLoans - a.totalLoans || b.totalBorrowed - a.totalBorrowed)
      .slice(0, 5);
  }

  /**
   * High risk loans — poor collection rate, many missed payments
   */
  async getHighRiskLoans() {
    const today = new Date();
    const loans = await this.loanModel
      .find({ status: { $in: ['Active', 'Overdue'] }, balance: { $gt: 0 } } as any)
      .populate('borrower', 'fullName mobile city area')
      .lean()
      .exec();

    const result: any[] = [];

    for (const loan of loans) {
      const payments = await this.paymentModel.find({ loan: (loan as any)._id } as any).lean().exec();
      const totalPaid = payments.reduce((s: number, p: any) => s + (p.amount || 0), 0);
      const collectionRate = loan.totalPayable > 0 ? Math.round((totalPaid / loan.totalPayable) * 100) : 0;

      const endDate = new Date(loan.endDate);
      const daysOverdue = endDate < today ? Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      // Calculate expected vs actual payments
      const startDate = new Date(loan.collectionStartDate || loan.interestStartDate);
      const daysSinceStart = Math.max(0, Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
      let expectedPayments = 0;
      if (loan.collectionType === 'Daily Collection') expectedPayments = daysSinceStart;
      else if (loan.collectionType === 'Weekly Collection') expectedPayments = Math.floor(daysSinceStart / 7);
      else if (loan.collectionType === 'Monthly Collection') expectedPayments = Math.floor(daysSinceStart / 30);

      const missedDays = Math.max(0, expectedPayments - payments.length);

      // Risk score: higher = worse
      let riskScore = 0;
      riskScore += Math.min(40, daysOverdue * 2); // max 40 from overdue days
      riskScore += Math.min(30, missedDays * 3);  // max 30 from missed
      riskScore += collectionRate < 50 ? 20 : collectionRate < 75 ? 10 : 0; // collection rate penalty
      riskScore += loan.loanAmount > 100000 ? 10 : 0; // large loan penalty
      riskScore = Math.min(100, riskScore);

      if (riskScore >= 40) {
        const reasons: string[] = [];
        if (missedDays > 0) reasons.push(`${missedDays} missed collections`);
        if (daysOverdue > 0) reasons.push(`${daysOverdue} days overdue`);
        if (collectionRate < 75) reasons.push(`${collectionRate}% collection rate`);

        result.push({
          _id: (loan as any)._id,
          loanId: loan.loanId,
          borrower: loan.borrower,
          loanAmount: loan.loanAmount,
          balance: loan.balance,
          missedDays,
          collectionRate,
          riskScore,
          reason: reasons.join(', '),
        });
      }
    }

    return result.sort((a, b) => b.riskScore - a.riskScore).slice(0, 10);
  }

  /**
   * Top profit loans — highest interest generators
   */
  async getTopProfitLoans() {
    const loans = await this.loanModel
      .find()
      .populate('borrower', 'fullName')
      .lean()
      .exec();

    return loans
      .filter(l => l.totalInterest > 0)
      .map(l => {
        const profitPercent = l.loanAmount > 0 ? Math.round((l.totalInterest / l.loanAmount) * 100) : 0;
        return {
          _id: (l as any)._id,
          loanId: l.loanId,
          borrower: l.borrower,
          loanType: l.loanType,
          loanAmount: l.loanAmount,
          totalInterest: l.totalInterest,
          totalPaid: l.totalPaid || 0,
          profitPercent,
          status: l.status,
        };
      })
      .sort((a, b) => b.totalInterest - a.totalInterest)
      .slice(0, 10);
  }

  /**
   * Loans closing within 30 days
   */
  async getLoansClosingSoon() {
    const today = new Date();
    const thirtyDaysLater = new Date(today);
    thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);

    const loans = await this.loanModel
      .find({ status: { $in: ['Active', 'Overdue'] }, balance: { $gt: 0 } } as any)
      .populate('borrower', 'fullName mobile')
      .lean()
      .exec();

    const result: any[] = [];

    for (const loan of loans) {
      const endDate = new Date(loan.endDate);
      const daysLeft = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (daysLeft <= 30) {
        // Check if on track
        const payments = await this.paymentModel.find({ loan: (loan as any)._id } as any).lean().exec();
        const totalPaid = payments.reduce((s: number, p: any) => s + (p.amount || 0), 0);
        const expectedPaid = loan.totalPayable * (1 - (Math.max(0, daysLeft) / ((loan.durationValue || 30) * (loan.durationType === 'Months' ? 30 : loan.durationType === 'Weeks' ? 7 : 1))));
        const onTrack = totalPaid >= expectedPaid * 0.8;

        result.push({
          _id: (loan as any)._id,
          loanId: loan.loanId,
          borrower: loan.borrower,
          endDate: loan.endDate,
          daysLeft,
          balance: loan.balance,
          dailyAmount: loan.dailyAmount || 0,
          onTrack,
        });
      }
    }

    return result.sort((a, b) => a.daysLeft - b.daysLeft);
  }

  /**
   * Loans likely to default — based on payment pattern analysis
   */
  async getLikelyDefaults() {
    const today = new Date();
    const loans = await this.loanModel
      .find({ status: { $in: ['Active', 'Overdue'] }, balance: { $gt: 0 } } as any)
      .populate('borrower', 'fullName mobile city area')
      .lean()
      .exec();

    const result: any[] = [];

    for (const loan of loans) {
      const payments = await this.paymentModel
        .find({ loan: (loan as any)._id } as any)
        .sort({ paymentDate: -1 })
        .lean()
        .exec();

      const totalPaid = payments.reduce((s: number, p: any) => s + (p.amount || 0), 0);
      const collectionRate = loan.totalPayable > 0 ? Math.round((totalPaid / loan.totalPayable) * 100) : 0;

      const endDate = new Date(loan.endDate);
      const daysOverdue = endDate < today ? Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      // Signals
      const signals: string[] = [];
      let defaultProbability = 0;

      // No payments in last 14 days
      const recentPayments = payments.filter((p: any) => {
        const diff = (today.getTime() - new Date(p.paymentDate).getTime()) / (1000 * 60 * 60 * 24);
        return diff <= 14;
      });
      if (recentPayments.length === 0 && payments.length > 0) {
        signals.push('No payments in last 14 days');
        defaultProbability += 25;
      }

      // Overdue
      if (daysOverdue > 0) {
        signals.push(`${daysOverdue} days overdue`);
        defaultProbability += Math.min(30, daysOverdue);
      }

      // Low collection rate
      if (collectionRate < 30) {
        signals.push(`Only ${collectionRate}% collected`);
        defaultProbability += 20;
      } else if (collectionRate < 60) {
        signals.push(`${collectionRate}% collection rate`);
        defaultProbability += 10;
      }

      // Decreasing payment trend
      if (payments.length >= 4) {
        const recent3 = payments.slice(0, 3).reduce((s: number, p: any) => s + (p.amount || 0), 0);
        const older3 = payments.slice(3, 6).reduce((s: number, p: any) => s + (p.amount || 0), 0);
        if (older3 > 0 && recent3 < older3 * 0.5) {
          signals.push('Decreasing payment trend');
          defaultProbability += 15;
        }
      }

      // No collateral
      if (!loan.collateral || loan.collateral === 'None') {
        signals.push('No collateral');
        defaultProbability += 5;
      }

      defaultProbability = Math.min(100, defaultProbability);

      if (defaultProbability >= 30 && signals.length >= 2) {
        result.push({
          _id: (loan as any)._id,
          loanId: loan.loanId,
          borrower: loan.borrower,
          loanAmount: loan.loanAmount,
          balance: loan.balance,
          defaultProbability,
          signals,
        });
      }
    }

    return result.sort((a, b) => b.defaultProbability - a.defaultProbability).slice(0, 10);
  }
}
