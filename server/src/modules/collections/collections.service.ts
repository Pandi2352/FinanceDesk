import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';
import { Payment, PaymentDocument } from '../payments/schemas/payment.schema';

@Injectable()
export class CollectionsService {
  constructor(
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  /**
   * Get all active/overdue loans that need collection, with today's
   * already-collected payments merged in so the UI shows collected/pending status.
   */
  async getToday(date?: string) {
    const today = date || new Date().toISOString().split('T')[0];

    // All non-closed loans
    const loans = await this.loanModel
      .find({ status: { $in: ['Active', 'Overdue'] } })
      .populate('borrower', 'fullName mobile city code')
      .populate('createdBy', 'name')
      .sort({ status: -1, createdAt: 1 })
      .exec();

    // Payments recorded on the selected date
    const todayPayments = await this.paymentModel
      .find({ paymentDate: today })
      .select('loan amount paymentType paymentMethod')
      .exec();

    // Build a map: loanId → payment recorded today
    const todayPayMap = new Map<string, any>();
    for (const p of todayPayments) {
      todayPayMap.set(p.loan.toString(), p);
    }

    return loans.map((loan) => {
      const todayPay = todayPayMap.get(loan._id.toString());
      const dueAmount =
        loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount || 0;

      return {
        _id: loan._id,
        loanId: loan.loanId,
        loanType: loan.loanType,
        collectionType: loan.collectionType,
        borrower: loan.borrower,
        dueAmount,
        balance: loan.balance,
        status: loan.status,
        collectedToday: todayPay?.amount || 0,
        isCollectedToday: !!todayPay,
        paymentMethod: todayPay?.paymentMethod || null,
      };
    });
  }

  /** Summary stats for today's collection screen */
  async getSummary(date?: string) {
    const today = date || new Date().toISOString().split('T')[0];

    const [activeLoans, todayPayments] = await Promise.all([
      this.loanModel.find({ status: { $in: ['Active', 'Overdue'] } }).exec(),
      this.paymentModel.find({ paymentDate: today }).exec(),
    ]);

    const totalDue = activeLoans.reduce(
      (s, l) => s + (l.dailyAmount || l.weeklyAmount || l.monthlyAmount || 0),
      0,
    );
    const totalCollected = todayPayments.reduce((s, p) => s + p.amount, 0);
    const collectedCount = todayPayments.length;
    const overdueCount = activeLoans.filter((l) => l.status === 'Overdue').length;
    const totalOutstanding = activeLoans.reduce((s, l) => s + l.balance, 0);

    return {
      totalDue,
      totalCollected,
      collectedCount,
      pendingCount: activeLoans.length - collectedCount,
      overdueCount,
      totalOutstanding,
      activeLoansCount: activeLoans.length,
    };
  }
}
