import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Borrower } from '../../borrowers/schemas/borrower.schema';
import { User } from '../../users/schemas/user.schema';

export type LoanDocument = Loan & Document;

@Schema({ timestamps: true })
export class Loan {
  @Prop({ unique: true, required: true })
  loanId: string; // e.g. LOAN-2024-0001

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Borrower', required: true })
  borrower: Borrower;

  @Prop({ required: true })
  loanType: string; // hand_loan, daily_collection, etc.

  @Prop({ required: true })
  loanAmount: number;

  @Prop({ required: true })
  interestMethod: string; // meter_daily, flat, monthly, weekly, advance

  @Prop({ required: true })
  interestRate: number;

  @Prop({ required: true })
  interestStartDate: string;

  @Prop({ required: true })
  durationType: string; // Days, Weeks, Months

  @Prop({ required: true })
  durationValue: number;

  @Prop({ default: 0 })
  advanceAmount: number;

  @Prop({ required: true })
  collectionType: string; // Daily Collection, Weekly Collection, etc.

  @Prop()
  collectionDay: string; // Monday, etc.

  @Prop({ required: true })
  collectionStartDate: string;

  @Prop({ required: true })
  paymentMode: string; // Cash, UPI, etc.

  @Prop({ required: true })
  disbursementDate: string;

  @Prop()
  givenBy: string;

  @Prop()
  location: string;

  @Prop({ default: 'None' })
  collateral: string;

  @Prop()
  guarantorName: string;

  @Prop()
  guarantorPhone: string;

  @Prop({ default: 'New Customer' })
  loanCategory: string;

  @Prop()
  notes: string;

  // Calculated Fields (redundant but good for reporting)
  @Prop({ required: true })
  totalInterest: number;

  @Prop({ required: true })
  totalPayable: number;

  @Prop({ required: true })
  actualCashGiven: number;

  @Prop({ required: true })
  endDate: string;

  @Prop({ default: 0 })
  dailyAmount: number;

  @Prop({ default: 0 })
  weeklyAmount: number;

  @Prop({ default: 0 })
  monthlyAmount: number;

  @Prop({ default: 'Active' })
  status: 'Active' | 'Closed' | 'Overdue' | 'Partially Closed';

  @Prop({ default: 0 })
  totalPaid: number;

  @Prop({ required: true })
  balance: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy: User;
}

export const LoanSchema = SchemaFactory.createForClass(Loan);
