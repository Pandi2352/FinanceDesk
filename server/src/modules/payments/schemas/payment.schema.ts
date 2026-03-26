import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Loan } from '../../loans/schemas/loan.schema';
import { Borrower } from '../../borrowers/schemas/borrower.schema';
import { User } from '../../users/schemas/user.schema';

export type PaymentDocument = Payment & Document;

@Schema({ timestamps: true })
export class Payment {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Loan', required: true })
  loan: Loan;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Borrower', required: true })
  borrower: Borrower;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  paymentDate: string;

  @Prop({ required: true })
  paymentType: string; // emi_payment, interest_only, partial_payment, full_settlement, penalty_payment

  @Prop({ required: true })
  paymentMethod: string; // cash, upi, bank_transfer, cheque

  @Prop()
  collectorName: string;

  @Prop()
  collectionArea: string;

  @Prop()
  notes: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy: User;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
