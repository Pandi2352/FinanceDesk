import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Borrower, BorrowerDocument } from '../borrowers/schemas/borrower.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Loan, LoanDocument } from '../loans/schemas/loan.schema';

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(Borrower.name) private borrowerModel: Model<BorrowerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
  ) {}

  async globalSearch(q: string) {
    if (!q) return { borrowers: [], users: [], loans: [] };
    const regex = new RegExp(q, 'i');

    const [borrowers, users, loans] = await Promise.all([
      this.borrowerModel.find({
        $or: [
          { fullName: regex },
          { mobile: regex },
          { aadhaar: regex },
          { code: regex },
        ]
      }).limit(5).exec(),
      this.userModel.find({
        $or: [
          { name: regex },
          { email: regex },
        ]
      }, { password: 0 }).limit(5).exec(),
      this.loanModel.find({
        $or: [
          { loanId: regex },
          { loanType: regex },
          { status: regex },
        ]
      }).populate('borrower', 'fullName').limit(5).exec(),
    ]);

    return {
      borrowers: borrowers.map(b => ({
        id: b._id,
        title: b.fullName,
        subtitle: `Code: ${b.code} | Mobile: ${b.mobile}`,
        link: `/borrowers/${b._id}`,
        type: 'Borrower',
        status: b.status,
      })),
      users: users.map(u => ({
        id: u._id,
        title: u.name,
        subtitle: u.email,
        link: `/profile`,
        type: 'User',
        status: 'Active',
      })),
      loans: loans.map(l => ({
        id: l._id,
        title: `Loan #${l.loanId}`,
        subtitle: `${l.borrower?.fullName || 'N/A'} | ${l.loanType} | Balance: ₹${l.balance}`,
        link: `/loans/${l._id}`,
        type: 'Loan',
        status: l.status,
      })),
    };
  }
}
