import { IsString, IsOptional, IsDateString, IsNumber, IsEnum, IsObject } from 'class-validator';

export class CreateBorrowerDto {
  @IsString()
  fullName: string;

  @IsString()
  mobile: string;

  @IsString()
  @IsOptional()
  altMobile?: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsDateString()
  @IsOptional()
  dob?: string;

  @IsString()
  @IsOptional()
  occupation?: string;

  @IsNumber()
  @IsOptional()
  monthlyIncome?: number;

  @IsString()
  line1: string;

  @IsString()
  @IsOptional()
  line2?: string;

  @IsString()
  @IsOptional()
  area?: string;

  @IsString()
  city: string;

  @IsString()
  @IsOptional()
  district?: string;

  @IsString()
  state: string;

  @IsString()
  pincode: string;

  @IsString()
  aadhaar: string;

  @IsString()
  @IsOptional()
  pan?: string;

  @IsString()
  @IsOptional()
  voterId?: string;

  @IsString()
  @IsOptional()
  drivingLicense?: string;

  @IsObject()
  @IsOptional()
  documents?: {
    aadhaarFront?: string;
    aadhaarBack?: string;
    panCard?: string;
    borrowerPhoto?: string;
    agreement?: string;
    others?: string;
  };

  @IsString()
  refName: string;

  @IsString()
  refMobile: string;

  @IsString()
  @IsOptional()
  relationship?: string;

  @IsString()
  @IsOptional()
  borrowerType?: string;

  @IsEnum(['Yes', 'No'])
  @IsOptional()
  previousLoanHistory?: 'Yes' | 'No';

  @IsEnum(['Low', 'Medium', 'High'])
  @IsOptional()
  riskLevel?: 'Low' | 'Medium' | 'High';

  @IsEnum(['Active', 'Inactive'])
  @IsOptional()
  status?: 'Active' | 'Inactive';
}
