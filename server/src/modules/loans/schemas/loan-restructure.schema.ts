import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type LoanRestructureDocument = LoanRestructure & Document;

@Schema({ timestamps: true })
export class LoanRestructure {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Loan', required: true, index: true })
  loan: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, enum: ['extend_duration', 'reduce_installment', 'change_interest', 'pause_loan'] })
  restructureType: string;

  // Before snapshot
  @Prop({ type: Object })
  before: {
    dailyAmount: number;
    weeklyAmount: number;
    monthlyAmount: number;
    interestRate: number;
    durationValue: number;
    endDate: string;
    balance: number;
  };

  // After snapshot
  @Prop({ type: Object })
  after: {
    dailyAmount: number;
    weeklyAmount: number;
    monthlyAmount: number;
    interestRate: number;
    durationValue: number;
    endDate: string;
    balance: number;
  };

  // Type-specific fields
  @Prop()
  extraDays: number;

  @Prop()
  newInstallment: number;

  @Prop()
  newRate: number;

  @Prop()
  pauseDays: number;

  @Prop()
  pauseStart: Date;

  @Prop()
  pauseEnd: Date;

  @Prop({ required: true })
  reason: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  doneBy: MongooseSchema.Types.ObjectId;
}

export const LoanRestructureSchema = SchemaFactory.createForClass(LoanRestructure);
