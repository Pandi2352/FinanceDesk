import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
  ) {}

  async create(createPaymentDto: CreatePaymentDto, userId: string): Promise<Payment> {
    const loan = await this.loanModel.findById(createPaymentDto.loanId);
    if (!loan) {
      throw new NotFoundException('Loan not found');
    }

    if (createPaymentDto.amount > loan.balance) {
      throw new BadRequestException(`Payment amount (${createPaymentDto.amount}) exceeds loan balance (${loan.balance})`);
    }

    // Create the payment record
    const payment = new this.paymentModel({
      ...createPaymentDto,
      loan: new Types.ObjectId(createPaymentDto.loanId),
      borrower: new Types.ObjectId(createPaymentDto.borrowerId),
      createdBy: userId,
    });
    
    const savedPayment = await payment.save();

    // Update the loan's financial stats
    const updatedTotalPaid = (loan.totalPaid || 0) + createPaymentDto.amount;
    const updatedBalance = loan.totalPayable - updatedTotalPaid;
    
    let updatedStatus = loan.status;
    if (updatedBalance <= 0) {
      updatedStatus = 'Closed';
    } else if (updatedBalance < loan.totalPayable) {
      // If balance is partially paid, we could set status to active/partially closed
      // If it was overdue, and they paid everything, set to active
      if (loan.status === 'Overdue' && updatedBalance > 0) {
        // We could logic check if it should stay overdue, but keeping it simple for now
        updatedStatus = 'Active';
      }
    }

    await this.loanModel.findByIdAndUpdate(createPaymentDto.loanId, {
      totalPaid: updatedTotalPaid,
      balance: updatedBalance,
      status: updatedStatus,
    });

    return savedPayment;
  }

  async findAll(query: any = {}): Promise<Payment[]> {
    const filter: any = {};
    if (query.borrowerId) filter.borrower = query.borrowerId;
    if (query.loanId) filter.loan = query.loanId;
    
    return this.paymentModel.find(filter)
      .populate('loan', 'loanId loanType')
      .populate('borrower', 'name mobile')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Payment> {
    const payment = await this.paymentModel.findById(id)
      .populate('loan')
      .populate('borrower')
      .populate('createdBy', 'name')
      .exec();
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async remove(id: string): Promise<any> {
    const payment = await this.paymentModel.findById(id);
    if (!payment) throw new NotFoundException('Payment not found');

    // Revert the loan stats
    const loan = await this.loanModel.findById(payment.loan);
    if (loan) {
      const revertedTotalPaid = (loan.totalPaid || 0) - payment.amount;
      const revertedBalance = loan.totalPayable - revertedTotalPaid;
      
      await this.loanModel.findByIdAndUpdate(payment.loan, {
        totalPaid: Math.max(0, revertedTotalPaid),
        balance: revertedBalance,
        status: revertedBalance > 0 ? 'Active' : 'Closed',
      });
    }

    return this.paymentModel.findByIdAndDelete(id).exec();
  }

  async getRecentPayments(limit = 10): Promise<Payment[]> {
    return this.paymentModel.find()
      .populate('loan', 'loanId')
      .populate('borrower', 'name')
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }
}
