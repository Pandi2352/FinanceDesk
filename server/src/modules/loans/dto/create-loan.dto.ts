import { IsString, IsNumber, IsOptional, IsEnum, IsNotEmpty, IsDateString, Min } from 'class-validator';

export class CreateLoanDto {
  @IsString()
  @IsNotEmpty()
  borrowerId: string;

  @IsString()
  @IsNotEmpty()
  loanType: string;

  @IsNumber()
  @Min(1000)
  loanAmount: number;

  @IsString()
  @IsNotEmpty()
  interestMethod: string;

  @IsNumber()
  @Min(0)
  interestRate: number;

  @IsDateString()
  interestStartDate: string;

  @IsString()
  @IsNotEmpty()
  durationType: string;

  @IsNumber()
  @Min(1)
  durationValue: number;

  @IsNumber()
  @IsOptional()
  advanceAmount?: number;

  @IsString()
  @IsNotEmpty()
  collectionType: string;

  @IsString()
  @IsOptional()
  collectionDay?: string;

  @IsDateString()
  collectionStartDate: string;

  @IsString()
  @IsNotEmpty()
  paymentMode: string;

  @IsDateString()
  disbursementDate: string;

  @IsString()
  @IsOptional()
  givenBy?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  collateral?: string;

  @IsString()
  @IsOptional()
  guarantorName?: string;

  @IsString()
  @IsOptional()
  guarantorPhone?: string;

  @IsString()
  @IsOptional()
  loanCategory?: string;

  @IsString()
  @IsOptional()
  notes?: string;

  // Calculated values from frontend or calculated on backend
  @IsNumber()
  @IsNotEmpty()
  totalInterest: number;

  @IsNumber()
  @IsNotEmpty()
  totalPayable: number;

  @IsNumber()
  @IsNotEmpty()
  actualCashGiven: number;

  @IsString()
  @IsNotEmpty()
  endDate: string;

  @IsNumber()
  @IsOptional()
  dailyAmount?: number;

  @IsNumber()
  @IsOptional()
  weeklyAmount?: number;

  @IsNumber()
  @IsOptional()
  monthlyAmount?: number;
}
