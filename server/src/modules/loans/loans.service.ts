import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Loan, LoanDocument } from './schemas/loan.schema';
import { CreateLoanDto } from './dto/create-loan.dto';

@Injectable()
export class LoansService {
  constructor(
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
  ) {}

  async create(createLoanDto: CreateLoanDto, userId: string): Promise<Loan> {
    const loanId = await this.generateLoanId();
    const newLoan = new this.loanModel({
      ...createLoanDto,
      loanId,
      borrower: new Types.ObjectId(createLoanDto.borrowerId),
      totalPaid: 0,
      balance: createLoanDto.totalPayable,
      createdBy: userId,
    });
    return newLoan.save();
  }

  async findAll(query?: { status?: string; borrowerId?: string }): Promise<Loan[]> {
    const filter: any = {};
    if (query?.status) filter.status = query.status;
    if (query?.borrowerId) filter.borrower = query.borrowerId;
    return this.loanModel.find(filter).populate('borrower').populate('createdBy', 'name email').sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Loan> {
    const loan = await this.loanModel.findById(id).populate('borrower').populate('createdBy', 'name email').exec();
    if (!loan) throw new NotFoundException('Loan not found');
    return loan;
  }

  async findByBorrower(borrowerId: string): Promise<Loan[]> {
    return this.loanModel.find({ borrower: borrowerId } as any)
      .populate('borrower')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .exec();
  }

  private async generateLoanId(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `LOAN-${year}-`;
    const lastLoan = await this.loanModel.findOne({ loanId: { $regex: `^${prefix}` } }).sort({ loanId: -1 }).exec();
    let nextNum = 1;
    if (lastLoan && lastLoan.loanId) {
      const parts = lastLoan.loanId.split('-');
      if (parts.length === 3) nextNum = parseInt(parts[2], 10) + 1;
    }
    return `${prefix}${nextNum.toString().padStart(4, '0')}`;
  }

  async update(id: string, updateLoanDto: any): Promise<Loan> {
    const loan = await this.loanModel.findByIdAndUpdate(id, updateLoanDto, { new: true }).exec();
    if (!loan) throw new NotFoundException('Loan not found');
    return loan;
  }

  async remove(id: string): Promise<any> {
    const result = await this.loanModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Loan not found');
    return result;
  }

  async updateStatus(id: string, status: string): Promise<Loan> {
    const loan = await this.loanModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
    if (!loan) throw new NotFoundException('Loan not found');
    return loan;
  }

  async getStats(): Promise<any> {
    const loans = await this.loanModel.find().exec();
    const stats = {
      totalActive: 0,
      totalOverdue: 0,
      totalDisbursed: 0,
      totalOutstanding: 0,
      totalLoans: loans.length,
    };

    loans.forEach(loan => {
      if (loan.status === 'Active') stats.totalActive++;
      if (loan.status === 'Overdue') stats.totalOverdue++;
      stats.totalDisbursed += loan.loanAmount || 0;
      if (loan.status !== 'Closed') {
        stats.totalOutstanding += (loan.balance || 0);
      }
    });

    return stats;
  }
}
