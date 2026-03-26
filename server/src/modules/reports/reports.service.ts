import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';
import { Payment } from '../payments/schemas/payment.schema';
import { Expense } from '../expenses/schemas/expense.schema';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<any>,
    @InjectModel(Expense.name) private expenseModel: Model<any>,
  ) {}

  /**
   * Daily Report — collections, new loans, expenses for a specific date
   */
  async getDailyReport(date?: string) {
    const targetDate = date || new Date().toISOString().split('T')[0];

    // Payments on this date
    const payments = await this.paymentModel
      .find({ paymentDate: targetDate } as any)
      .populate('borrower', 'fullName mobile')
      .populate('loan', 'loanId loanType')
      .lean()
      .exec();

    const collected = payments.reduce((s: number, p: any) => s + (p.amount || 0), 0);

    // New loans created on this date
    const allLoans = await this.loanModel
      .find()
      .populate('borrower', 'fullName mobile')
      .lean()
      .exec();

    const newLoans = allLoans.filter(l => {
      const cDate = new Date((l as any).createdAt).toISOString().split('T')[0];
      return cDate === targetDate;
    });

    const loansGiven = newLoans.reduce((s, l) => s + (l.actualCashGiven || 0), 0);

    // Expenses on this date
    const expenses = await this.expenseModel
      .find({ date: targetDate } as any)
      .lean()
      .exec();

    const totalExpenses = expenses.reduce((s: number, e: any) => s + (e.amount || 0), 0);

    return {
      date: targetDate,
      collected,
      loansGiven,
      totalExpenses,
      paymentsCount: payments.length,
      newLoansCount: newLoans.length,
      expensesCount: expenses.length,
      payments,
      newLoans: newLoans.map(l => ({
        _id: (l as any)._id,
        loanId: l.loanId,
        borrower: l.borrower,
        loanAmount: l.loanAmount,
        actualCashGiven: l.actualCashGiven,
        loanType: l.loanType,
        interestRate: l.interestRate,
        interestMethod: l.interestMethod,
      })),
      expenses,
    };
  }

  /**
   * Monthly Report — aggregated by week with profit calculation
   */
  async getMonthlyReport(month?: string, year?: string) {
    const now = new Date();
    const m = month ? parseInt(month) - 1 : now.getMonth();
    const y = year ? parseInt(year) : now.getFullYear();

    const monthStart = new Date(y, m, 1);
    const monthEnd = new Date(y, m + 1, 0);
    const monthStartStr = monthStart.toISOString().split('T')[0];
    const monthEndStr = monthEnd.toISOString().split('T')[0];

    // Payments in this month
    const payments = await this.paymentModel
      .find({
        paymentDate: { $gte: monthStartStr, $lte: monthEndStr },
      } as any)
      .lean()
      .exec();

    const totalCollected = payments.reduce((s: number, p: any) => s + (p.amount || 0), 0);

    // Loans created in this month
    const allLoans = await this.loanModel.find().lean().exec();
    const monthLoans = allLoans.filter(l => {
      const cDate = new Date((l as any).createdAt);
      return cDate >= monthStart && cDate <= monthEnd;
    });
    const totalLoansGiven = monthLoans.reduce((s, l) => s + (l.actualCashGiven || 0), 0);

    // Loans closed this month
    const closedThisMonth = allLoans.filter(l => {
      if (l.status !== 'Closed') return false;
      const uDate = new Date((l as any).updatedAt);
      return uDate >= monthStart && uDate <= monthEnd;
    }).length;

    // Expenses in this month
    const expenses = await this.expenseModel
      .find({
        date: { $gte: monthStartStr, $lte: monthEndStr },
      } as any)
      .lean()
      .exec();

    const totalExpenses = expenses.reduce((s: number, e: any) => s + (e.amount || 0), 0);

    const grossProfit = totalCollected - totalLoansGiven;
    const netProfit = grossProfit - totalExpenses;

    // Weekly breakdown
    const weeklyBreakdown: any[] = [];
    let weekStart = new Date(monthStart);
    let weekNum = 1;

    while (weekStart <= monthEnd) {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      if (weekEnd > monthEnd) weekEnd.setTime(monthEnd.getTime());

      const wsStr = weekStart.toISOString().split('T')[0];
      const weStr = weekEnd.toISOString().split('T')[0];

      const weekPayments = payments.filter((p: any) => p.paymentDate >= wsStr && p.paymentDate <= weStr);
      const weekExpenses = expenses.filter((e: any) => e.date >= wsStr && e.date <= weStr);

      const weekCollected = weekPayments.reduce((s: number, p: any) => s + (p.amount || 0), 0);
      const weekExpenseTotal = weekExpenses.reduce((s: number, e: any) => s + (e.amount || 0), 0);

      const weekLoans = monthLoans.filter(l => {
        const cStr = new Date((l as any).createdAt).toISOString().split('T')[0];
        return cStr >= wsStr && cStr <= weStr;
      });
      const weekLoansGiven = weekLoans.reduce((s, l) => s + (l.actualCashGiven || 0), 0);

      weeklyBreakdown.push({
        week: `Week ${weekNum} (${weekStart.getDate()}-${weekEnd.getDate()})`,
        collected: weekCollected,
        loansGiven: weekLoansGiven,
        expenses: weekExpenseTotal,
        net: weekCollected - weekExpenseTotal,
      });

      weekStart = new Date(weekEnd);
      weekStart.setDate(weekStart.getDate() + 1);
      weekNum++;
    }

    // Active loans at end of month
    const activeLoans = allLoans.filter(l => l.status === 'Active').length;

    const monthName = monthStart.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

    return {
      month: monthName,
      totalCollected,
      totalLoansGiven,
      totalExpenses,
      grossProfit,
      netProfit,
      activeLoans,
      closedThisMonth,
      newLoansCount: monthLoans.length,
      weeklyBreakdown,
    };
  }

  /**
   * Pending Loans — all loans with remaining balance
   */
  async getPendingLoans() {
    const today = new Date();

    const loans = await this.loanModel
      .find({ status: { $in: ['Active', 'Overdue'] }, balance: { $gt: 0 } } as any)
      .populate('borrower', 'fullName mobile city')
      .lean()
      .exec();

    const result = loans.map(l => {
      const endDate = new Date(l.endDate);
      const daysOverdue = endDate < today ? Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;

      return {
        _id: (l as any)._id,
        loanId: l.loanId,
        borrower: l.borrower,
        loanAmount: l.loanAmount,
        totalPayable: l.totalPayable,
        balance: l.balance,
        endDate: l.endDate,
        status: daysOverdue > 0 ? 'Overdue' : l.status,
        daysOverdue,
        loanType: l.loanType,
      };
    });

    const totalPendingBalance = result.reduce((s, l) => s + l.balance, 0);
    const overdueCount = result.filter(l => l.daysOverdue > 0).length;

    return {
      data: result.sort((a, b) => b.balance - a.balance),
      stats: {
        totalPendingBalance,
        totalPendingLoans: result.length,
        overdueCount,
        activeOnTime: result.length - overdueCount,
      },
    };
  }

  /**
   * Borrower History — complete loan + payment summary for a borrower
   */
  async getBorrowerHistory(borrowerId: string) {
    const loans = await this.loanModel
      .find({ borrower: new Types.ObjectId(borrowerId) } as any)
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    const payments = await this.paymentModel
      .find({ borrower: new Types.ObjectId(borrowerId) } as any)
      .populate('loan', 'loanId loanType')
      .sort({ paymentDate: -1 })
      .lean()
      .exec();

    const totalLoans = loans.length;
    const activeLoans = loans.filter(l => l.status === 'Active').length;
    const closedLoans = loans.filter(l => l.status === 'Closed').length;
    const totalBorrowed = loans.reduce((s, l) => s + (l.loanAmount || 0), 0);
    const totalPaid = payments.reduce((s: number, p: any) => s + (p.amount || 0), 0);
    const totalOutstanding = loans.filter(l => l.status !== 'Closed').reduce((s, l) => s + (l.balance || 0), 0);

    return {
      summary: {
        totalLoans,
        activeLoans,
        closedLoans,
        totalBorrowed,
        totalPaid,
        totalOutstanding,
      },
      loans: loans.map(l => ({
        _id: (l as any)._id,
        loanId: l.loanId,
        loanType: l.loanType,
        loanAmount: l.loanAmount,
        totalPayable: l.totalPayable,
        balance: l.balance,
        status: l.status,
        startDate: l.interestStartDate,
        endDate: l.endDate,
        createdAt: (l as any).createdAt,
      })),
      recentPayments: payments.slice(0, 20),
    };
  }
}
