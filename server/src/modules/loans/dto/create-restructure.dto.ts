import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsNumber, IsEnum } from 'class-validator';

export class CreateRestructureDto {
  @ApiProperty({ enum: ['extend_duration', 'reduce_installment', 'change_interest', 'pause_loan'] })
  @IsEnum(['extend_duration', 'reduce_installment', 'change_interest', 'pause_loan'])
  @IsNotEmpty()
  restructureType: string;

  @ApiPropertyOptional({ description: 'Extra days to add (for extend_duration)' })
  @IsOptional()
  @IsNumber()
  extraDays?: number;

  @ApiPropertyOptional({ description: 'New daily/weekly/monthly amount (for reduce_installment)' })
  @IsOptional()
  @IsNumber()
  newInstallment?: number;

  @ApiPropertyOptional({ description: 'New interest rate (for change_interest)' })
  @IsOptional()
  @IsNumber()
  newRate?: number;

  @ApiPropertyOptional({ description: 'Days to pause (for pause_loan)' })
  @IsOptional()
  @IsNumber()
  pauseDays?: number;

  @ApiProperty({ description: 'Reason for restructuring' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
