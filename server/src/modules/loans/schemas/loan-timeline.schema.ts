import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type LoanTimelineDocument = LoanTimeline & Document;

@Schema({ timestamps: true })
export class LoanTimeline {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Loan', required: true, index: true })
  loan: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  eventType: string;
  // loan_created, disbursed, payment, missed, overdue_detected,
  // recovery_call, recovery_visit, restructured, paused, resumed,
  // partial_payment, full_settlement, loan_closed

  @Prop({ required: true })
  title: string;

  @Prop()
  description: string;

  @Prop()
  amount: number;

  @Prop()
  balanceAfter: number;

  @Prop()
  meta: string;

  @Prop({ required: true })
  eventDate: Date;

  @Prop({ default: 'system', enum: ['system', 'admin', 'payment'] })
  triggeredBy: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy: MongooseSchema.Types.ObjectId;
}

export const LoanTimelineSchema = SchemaFactory.createForClass(LoanTimeline);
LoanTimelineSchema.index({ loan: 1, eventDate: -1 });
