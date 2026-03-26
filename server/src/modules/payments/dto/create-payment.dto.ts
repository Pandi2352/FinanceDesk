import { IsString, IsNumber, IsOptional, IsNotEmpty, IsDateString, Min } from 'class-validator';

export class CreatePaymentDto {
  @IsString()
  @IsNotEmpty()
  loanId: string; // The mongodb ID of the loan

  @IsString()
  @IsNotEmpty()
  borrowerId: string; // The mongodb ID of the borrower

  @IsNumber()
  @Min(1)
  amount: number;

  @IsDateString()
  paymentDate: string;

  @IsString()
  @IsNotEmpty()
  paymentType: string;

  @IsString()
  @IsNotEmpty()
  paymentMethod: string;

  @IsString()
  @IsOptional()
  collectorName?: string;

  @IsString()
  @IsOptional()
  collectionArea?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
