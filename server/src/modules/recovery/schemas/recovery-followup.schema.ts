import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type RecoveryFollowupDocument = RecoveryFollowup & Document;

@Schema({ timestamps: true })
export class RecoveryFollowup {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Loan', required: true, index: true })
  loan: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Borrower', required: true, index: true })
  borrower: MongooseSchema.Types.ObjectId;

  @Prop({
    required: true,
    enum: ['called', 'visited', 'promised', 'no_response', 'partial_paid', 'legal_warning'],
  })
  followupType: string;

  @Prop({ required: true })
  notes: string;

  @Prop({ required: true })
  followupDate: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  addedBy: MongooseSchema.Types.ObjectId;
}

export const RecoveryFollowupSchema = SchemaFactory.createForClass(RecoveryFollowup);
RecoveryFollowupSchema.index({ borrower: 1, followupDate: -1 });
