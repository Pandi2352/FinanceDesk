import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type UserDocument = User & Document;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @ApiProperty()
  @Prop({ required: true, trim: true })
  name: string;

  @ApiProperty()
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @ApiProperty()
  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ required: true })
  password: string;

  @ApiProperty()
  @Prop({ default: null })
  photo: string;

  @ApiProperty()
  @Prop({ default: 'active', enum: ['active', 'inactive'] })
  status: string;

  @ApiProperty()
  @Prop({ default: null })
  lastLogin: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
