import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsOptional, IsDateString } from 'class-validator';

export class CreateFollowupDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  loanId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  borrowerId: string;

  @ApiProperty({ enum: ['called', 'visited', 'promised', 'no_response', 'partial_paid', 'legal_warning'] })
  @IsEnum(['called', 'visited', 'promised', 'no_response', 'partial_paid', 'legal_warning'])
  followupType: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  notes: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  followupDate?: string;
}

export class UpdateRecoveryStatusDto {
  @ApiProperty({ enum: ['pending_recovery', 'in_progress', 'recovered', 'legal_notice'] })
  @IsEnum(['pending_recovery', 'in_progress', 'recovered', 'legal_notice'])
  status: string;
}
