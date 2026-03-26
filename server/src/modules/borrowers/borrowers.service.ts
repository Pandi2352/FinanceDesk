import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Borrower, BorrowerDocument } from './schemas/borrower.schema';
import { CreateBorrowerDto } from './dto/create-borrower.dto';
import { UpdateBorrowerDto } from './dto/update-borrower.dto';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';

@Injectable()
export class BorrowersService {
  constructor(
    @InjectModel(Borrower.name) private borrowerModel: Model<BorrowerDocument>,
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
  ) {}

  async create(createBorrowerDto: CreateBorrowerDto, userId: string): Promise<Borrower> {
    const nextCode = await this.generateBorrowerCode();
    const createdBorrower = new this.borrowerModel({
      ...createBorrowerDto,
      code: nextCode,
      createdBy: userId,
    });
    return createdBorrower.save();
  }

  async findAll(query?: { search?: string; status?: string; riskLevel?: string }): Promise<any[]> {
    const filter: any = {};
    if (query?.search) {
      filter.$or = [
        { fullName: { $regex: query.search, $options: 'i' } },
        { mobile: { $regex: query.search, $options: 'i' } },
        { code: { $regex: query.search, $options: 'i' } },
      ];
    }
    if (query?.status && query.status !== 'All') {
      filter.status = query.status;
    }
    if (query?.riskLevel && query.riskLevel !== 'All') {
      filter.riskLevel = query.riskLevel;
    }

    const borrowers = await this.borrowerModel
      .find(filter)
      .populate('createdBy', 'name email photo')
      .sort({ createdAt: -1 })
      .exec();

    // Fetch loan aggregates for these borrowers
    const borrowerIds = borrowers.map(b => b._id);
    const loanStats = await this.loanModel.aggregate([
      { $match: { borrower: { $in: borrowerIds }, status: { $ne: 'Closed' } } },
      { $group: {
          _id: '$borrower',
          activeLoans: { $sum: 1 },
          pendingAmount: { $sum: '$balance' }
      }}
    ]);

    const statsMap = new Map(loanStats.map(s => [s._id.toString(), s]));

    return borrowers.map(b => {
      const bObj = b.toObject();
      const s = statsMap.get(b._id.toString());
      return {
        ...bObj,
        activeLoans: s?.activeLoans || 0,
        pendingAmount: s?.pendingAmount || 0,
      };
    });
  }

  async findOne(id: string): Promise<Borrower> {
    const borrower = await this.borrowerModel.findById(id).populate('createdBy', 'name email photo').exec();
    if (!borrower) {
      throw new NotFoundException(`Borrower with ID ${id} not found`);
    }
    return borrower;
  }

  async update(id: string, updateBorrowerDto: UpdateBorrowerDto): Promise<Borrower> {
    const updatedBorrower = await this.borrowerModel
      .findByIdAndUpdate(id, updateBorrowerDto, { new: true })
      .exec();
    if (!updatedBorrower) {
      throw new NotFoundException(`Borrower with ID ${id} not found`);
    }
    return updatedBorrower;
  }

  async remove(id: string): Promise<Borrower> {
    const deletedBorrower = await this.borrowerModel.findByIdAndDelete(id).exec();
    if (!deletedBorrower) {
      throw new NotFoundException(`Borrower with ID ${id} not found`);
    }
    return deletedBorrower;
  }

  async getStats() {
    const [total, active, highRisk, loans] = await Promise.all([
      this.borrowerModel.countDocuments().exec(),
      this.borrowerModel.countDocuments({ status: 'Active' }).exec(),
      this.borrowerModel.countDocuments({ riskLevel: 'High' }).exec(),
      this.loanModel.aggregate([
        { $match: { status: { $ne: 'Closed' } } },
        { $group: { _id: null, totalPending: { $sum: '$balance' } } }
      ])
    ]);

    return {
      total,
      active,
      highRisk,
      totalPending: loans[0]?.totalPending || 0,
    };
  }

  private async generateBorrowerCode(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `BORR-${year}-`;
    
    // Find the latest borrower created this year
    const lastBorrower = await this.borrowerModel
      .findOne({ code: { $regex: `^${prefix}` } })
      .sort({ code: -1 })
      .exec();

    let nextNumber = 1;
    if (lastBorrower && lastBorrower.code) {
      const parts = lastBorrower.code.split('-');
      if (parts.length === 3) {
        // Handle cases where parts[2] might not be a number
        const num = parseInt(parts[2], 10);
        if (!isNaN(num)) nextNumber = num + 1;
      }
    }

    const paddedNumber = nextNumber.toString().padStart(4, '0');
    return `${prefix}${paddedNumber}`;
  }
}
