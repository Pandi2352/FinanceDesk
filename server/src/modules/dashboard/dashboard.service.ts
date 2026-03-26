import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';
import { Payment, PaymentDocument } from '../payments/schemas/payment.schema';
import { Expense } from '../expenses/schemas/expense.schema';
import { Borrower } from '../borrowers/schemas/borrower.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<any>,
    @InjectModel(Expense.name) private expenseModel: Model<any>,
    @InjectModel(Borrower.name) private borrowerModel: Model<any>,
  ) {}

  /**
   * Main dashboard summary — all key business metrics
   */
  async getSummary() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    // Loan aggregations
    const allLoans = await this.loanModel.find().lean().exec();
    const activeLoans = allLoans.filter(l => l.status === 'Active');
    const overdueLoans = allLoans.filter(l => l.status === 'Overdue');
    const closedLoans = allLoans.filter(l => l.status === 'Closed');

    const totalLoanGiven = allLoans.reduce((s, l) => s + (l.loanAmount || 0), 0);
    const totalOutstanding = allLoans.filter(l => l.status !== 'Closed').reduce((s, l) => s + (l.balance || 0), 0);

    // Payment aggregations
    const allPayments = await this.paymentModel.find().lean().exec();
    const totalCollected = allPayments.reduce((s: number, p: any) => s + (p.amount || 0), 0);

    const todayPayments = allPayments.filter((p: any) => {
      const pDate = new Date(p.paymentDate).toISOString().split('T')[0];
      return pDate === todayStr;
    });
    const todayCollection = todayPayments.reduce((s: number, p: any) => s + (p.amount || 0), 0);

    const monthPayments = allPayments.filter((p: any) => new Date(p.paymentDate) >= monthStart);
    const monthCollection = monthPayments.reduce((s: number, p: any) => s + (p.amount || 0), 0);

    // Expense aggregations
    const allExpenses = await this.expenseModel.find().lean().exec();
    const totalExpenses = allExpenses.reduce((s: number, e: any) => s + (e.amount || 0), 0);
    const monthExpenses = allExpenses
      .filter((e: any) => new Date(e.date) >= monthStart)
      .reduce((s: number, e: any) => s + (e.amount || 0), 0);

    // Profit
    const totalInterestEarned = allLoans.reduce((s, l) => s + (l.totalInterest || 0), 0);
    const grossProfit = totalCollected - totalLoanGiven;
    const netProfit = grossProfit - totalExpenses;

    // Borrower count
    const totalBorrowers = await this.borrowerModel.countDocuments();
    const activeBorrowers = await this.borrowerModel.countDocuments({ status: 'Active' });

    // Today's new loans
    const todayLoans = allLoans.filter(l => {
      const cDate = new Date((l as any).createdAt).toISOString().split('T')[0];
      return cDate === todayStr;
    });
    const todayDisbursed = todayLoans.reduce((s, l) => s + (l.actualCashGiven || 0), 0);

    return {
      // Core metrics
      totalLoanGiven,
      totalCollected,
      totalOutstanding,
      totalExpenses,
      grossProfit,
      netProfit,
      totalInterestEarned,

      // Counts
      activeLoans: activeLoans.length,
      overdueLoans: overdueLoans.length,
      closedLoans: closedLoans.length,
      totalLoans: allLoans.length,
      totalBorrowers,
      activeBorrowers,

      // Today
      todayCollection,
      todayDisbursed,
      todayPaymentsCount: todayPayments.length,
      todayNewLoans: todayLoans.length,

      // This month
      monthCollection,
      monthExpenses,
    };
  }

  /**
   * Recent loans — last 5 created
   */
  async getRecentLoans() {
    return this.loanModel
      .find()
      .populate('borrower', 'fullName mobile city')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
      .exec();
  }

  /**
   * Overdue loans list for dashboard
   */
  async getOverdueLoans() {
    const today = new Date();

    const loans = await this.loanModel
      .find({ status: { $in: ['Active', 'Overdue'] }, balance: { $gt: 0 } } as any)
      .populate('borrower', 'fullName mobile city')
      .lean()
      .exec();

    const overdue: any[] = [];

    for (const loan of loans) {
      const endDate = new Date(loan.endDate);
      if (endDate < today) {
        const daysOverdue = Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24));
        overdue.push({
          _id: (loan as any)._id,
          loanId: loan.loanId,
          borrower: loan.borrower,
          loanAmount: loan.loanAmount,
          balance: loan.balance,
          daysOverdue,
          endDate: loan.endDate,
          loanType: loan.loanType,
        });
      }
    }

    return overdue.sort((a, b) => b.daysOverdue - a.daysOverdue).slice(0, 10);
  }

  /**
   * Collection chart data — daily totals for last 7 or 30 days
   */
  async getCollectionChart(period: string = 'week') {
    const days = period === 'month' ? 30 : 7;
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - days + 1);

    const payments = await this.paymentModel
      .find({
        paymentDate: { $gte: startDate.toISOString().split('T')[0] },
      } as any)
      .lean()
      .exec();

    // Group by date
    const chartData: { date: string; label: string; collected: number; count: number }[] = [];

    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' });

      const dayPayments = payments.filter((p: any) => {
        const pDate = new Date(p.paymentDate).toISOString().split('T')[0];
        return pDate === dateStr;
      });

      chartData.push({
        date: dateStr,
        label: dayLabel,
        collected: dayPayments.reduce((s: number, p: any) => s + (p.amount || 0), 0),
        count: dayPayments.length,
      });
    }

    return chartData;
  }
}
