import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';
import { RecoveryFollowup, RecoveryFollowupDocument } from './schemas/recovery-followup.schema';
import { Payment, PaymentDocument } from '../payments/schemas/payment.schema';
import { CreateFollowupDto } from './dto/create-followup.dto';

@Injectable()
export class RecoveryService {
  constructor(
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
    @InjectModel(RecoveryFollowup.name) private followupModel: Model<RecoveryFollowupDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  /**
   * Get all overdue loans with computed fields
   */
  async getOverdueLoans(query: { status?: string; sort?: string }) {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Loans that are active/overdue and past their end date, or have missed payments
    const loans = await this.loanModel
      .find({
        status: { $in: ['Active', 'Overdue'] },
        balance: { $gt: 0 },
      } as any)
      .populate('borrower', 'fullName mobile city area refName refPhone riskLevel')
      .lean()
      .exec();

    // Calculate overdue info for each loan
    const overdueLoans: any[] = [];

    for (const loan of loans) {
      const endDate = new Date(loan.endDate);
      const daysOverdue = endDate < today ? Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      // Get last payment
      const lastPayment = await this.paymentModel
        .findOne({ loan: (loan as any)._id } as any)
        .sort({ paymentDate: -1 })
        .lean()
        .exec();

      // Calculate missed payments (simplified — based on collection type)
      let missedPayments = 0;
      const installmentAmount = loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount || 0;

      if (installmentAmount > 0 && loan.balance > 0) {
        const expectedPayments = this.getExpectedPayments(loan, today);
        const actualPayments = await this.paymentModel.countDocuments({ loan: (loan as any)._id } as any);
        missedPayments = Math.max(0, expectedPayments - actualPayments);
      }

      // Only include if truly overdue (past end date or missed payments > 0)
      if (daysOverdue > 0 || missedPayments > 2) {
        const overdueAmount = missedPayments * installmentAmount;

        // Get follow-up count
        const followupCount = await this.followupModel.countDocuments({ loan: (loan as any)._id } as any);

        // Determine recovery status
        let recoveryStatus = 'pending_recovery';
        if (followupCount > 0) {
          const lastFollowup = await this.followupModel
            .findOne({ loan: (loan as any)._id } as any)
            .sort({ followupDate: -1 })
            .lean()
            .exec();
          if (lastFollowup?.followupType === 'legal_warning') recoveryStatus = 'legal_notice';
          else recoveryStatus = 'in_progress';
        }

        // Determine priority
        const priority = daysOverdue >= 30 ? 'critical' : daysOverdue >= 14 ? 'high' : 'medium';

        overdueLoans.push({
          _id: (loan as any)._id,
          loanId: loan.loanId,
          loan,
          borrower: loan.borrower,
          loanType: loan.loanType,
          loanAmount: loan.loanAmount,
          balance: loan.balance,
          overdueAmount: Math.round(overdueAmount),
          daysOverdue,
          missedPayments,
          installmentAmount,
          collectionType: loan.collectionType,
          endDate: loan.endDate,
          lastPaymentDate: lastPayment?.paymentDate || null,
          lastPaymentAmount: lastPayment?.amount || 0,
          recoveryStatus,
          priority,
          followupCount,
        });
      }
    }

    // Sort
    if (query.sort === 'amount') {
      overdueLoans.sort((a, b) => b.overdueAmount - a.overdueAmount);
    } else {
      overdueLoans.sort((a, b) => b.daysOverdue - a.daysOverdue);
    }

    // Filter by status
    const filtered = query.status && query.status !== 'All'
      ? overdueLoans.filter(l => l.recoveryStatus === query.status)
      : overdueLoans;

    // Stats
    const totalOverdueAmount = overdueLoans.reduce((s, l) => s + l.overdueAmount, 0);
    const uniqueBorrowers = new Set(overdueLoans.map(l => String((l.borrower as any)?._id))).size;
    const avgDaysOverdue = overdueLoans.length > 0
      ? Math.round(overdueLoans.reduce((s, l) => s + l.daysOverdue, 0) / overdueLoans.length)
      : 0;
    const criticalCount = overdueLoans.filter(l => l.priority === 'critical').length;
    const legalCount = overdueLoans.filter(l => l.recoveryStatus === 'legal_notice').length;

    return {
      data: filtered,
      stats: {
        totalOverdueAmount,
        totalOverdueLoans: overdueLoans.length,
        totalBorrowers: uniqueBorrowers,
        avgDaysOverdue,
        criticalCount,
        legalCount,
      },
    };
  }

  /**
   * Get recovery details for a specific borrower
   */
  async getBorrowerRecovery(borrowerId: string) {
    const overdueLoans = await this.loanModel
      .find({
        borrower: new Types.ObjectId(borrowerId),
        status: { $in: ['Active', 'Overdue'] },
        balance: { $gt: 0 },
      } as any)
      .lean()
      .exec();

    const today = new Date();
    const loansWithOverdue: any[] = [];

    for (const loan of overdueLoans) {
      const endDate = new Date(loan.endDate);
      const daysOverdue = endDate < today ? Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      const installment = loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount || 0;
      const expectedPayments = this.getExpectedPayments(loan, today);
      const actualPayments = await this.paymentModel.countDocuments({ loan: (loan as any)._id } as any);
      const missedPayments = Math.max(0, expectedPayments - actualPayments);

      const lastPayment = await this.paymentModel
        .findOne({ loan: (loan as any)._id } as any)
        .sort({ paymentDate: -1 })
        .lean()
        .exec();

      loansWithOverdue.push({
        ...loan,
        daysOverdue,
        missedPayments,
        overdueAmount: missedPayments * installment,
        installmentAmount: installment,
        lastPaymentDate: lastPayment?.paymentDate || null,
        lastPaymentAmount: lastPayment?.amount || 0,
      });
    }

    const totalOverdue = loansWithOverdue.reduce((s, l) => s + l.overdueAmount, 0);
    const totalBalance = loansWithOverdue.reduce((s, l) => s + l.balance, 0);

    return {
      overdueLoans: loansWithOverdue,
      totalOverdue,
      totalBalance,
    };
  }

  /**
   * Add a follow-up entry
   */
  async createFollowup(dto: CreateFollowupDto, userId?: string): Promise<RecoveryFollowupDocument> {
    return this.followupModel.create({
      loan: new Types.ObjectId(dto.loanId),
      borrower: new Types.ObjectId(dto.borrowerId),
      followupType: dto.followupType,
      notes: dto.notes,
      followupDate: dto.followupDate ? new Date(dto.followupDate) : new Date(),
      addedBy: userId ? new Types.ObjectId(userId) : undefined,
    } as any);
  }

  /**
   * Get follow-up history for a borrower
   */
  async getFollowups(borrowerId: string): Promise<RecoveryFollowupDocument[]> {
    return this.followupModel
      .find({ borrower: new Types.ObjectId(borrowerId) } as any)
      .populate('addedBy', 'name')
      .populate('loan', 'loanId loanType')
      .sort({ followupDate: -1 })
      .exec();
  }

  /**
   * Update recovery status on a loan
   */
  async updateLoanRecoveryStatus(loanId: string, status: string) {
    const loan = await this.loanModel.findById(loanId);
    if (!loan) throw new NotFoundException('Loan not found.');

    if (status === 'recovered') {
      // If recovered, set loan back to Active
      loan.status = 'Active';
    } else if (status === 'legal_notice') {
      loan.status = 'Overdue';
    }
    await loan.save();

    return { message: `Recovery status updated to ${status}`, loanId, status };
  }

  /**
   * Calculate expected payments based on loan type and collection dates
   */
  private getExpectedPayments(loan: any, today: Date): number {
    const startDate = new Date(loan.collectionStartDate || loan.interestStartDate);
    const daysSinceStart = Math.max(0, Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));

    if (loan.collectionType === 'Daily Collection') return daysSinceStart;
    if (loan.collectionType === 'Weekly Collection') return Math.floor(daysSinceStart / 7);
    if (loan.collectionType === 'Monthly Collection') return Math.floor(daysSinceStart / 30);
    if (loan.collectionType === 'End Payment') return daysSinceStart >= loan.durationValue ? 1 : 0;

    return 0;
  }
}
