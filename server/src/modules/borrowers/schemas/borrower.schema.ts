import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type BorrowerDocument = Borrower & Document;

@Schema({ timestamps: true })
export class Borrower {
  @Prop({ required: true, unique: true })
  code: string; // Auto-generated BORR-YYYY-XXXX

  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  mobile: string;

  @Prop()
  altMobile: string;

  @Prop()
  gender: string;

  @Prop()
  dob: Date;

  @Prop()
  occupation: string;

  @Prop()
  monthlyIncome: number;

  @Prop({ required: true })
  line1: string;

  @Prop()
  line2: string;

  @Prop()
  area: string;

  @Prop({ required: true })
  city: string;

  @Prop()
  district: string;

  @Prop({ required: true })
  state: string;

  @Prop({ required: true })
  pincode: string;

  @Prop({ required: true })
  aadhaar: string;

  @Prop()
  pan: string;

  @Prop()
  voterId: string;

  @Prop()
  drivingLicense: string;

  @Prop({ type: Object })
  documents: {
    aadhaarFront?: string;
    aadhaarBack?: string;
    panCard?: string;
    borrowerPhoto?: string;
    agreement?: string;
    others?: string;
  };

  @Prop({ required: true })
  refName: string;

  @Prop({ required: true })
  refMobile: string;

  @Prop()
  relationship: string;

  @Prop()
  borrowerType: string;

  @Prop()
  previousLoanHistory: 'Yes' | 'No';

  @Prop({ default: 'Low', enum: ['Low', 'Medium', 'High'] })
  riskLevel: 'Low' | 'Medium' | 'High';

  @Prop({ default: 'Active', enum: ['Active', 'Inactive'] })
  status: 'Active' | 'Inactive';

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy: User;
}

export const BorrowerSchema = SchemaFactory.createForClass(Borrower);
