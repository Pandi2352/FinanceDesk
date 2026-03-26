import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsNumber, IsDateString } from 'class-validator';

export class CreateTimelineDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  loanId: string;

  @ApiProperty({ enum: ['loan_created', 'disbursed', 'payment', 'missed', 'overdue_detected', 'recovery_call', 'recovery_visit', 'restructured', 'paused', 'resumed', 'partial_payment', 'full_settlement', 'loan_closed'] })
  @IsString()
  @IsNotEmpty()
  eventType: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  balanceAfter?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  meta?: string;

  @ApiProperty()
  @IsDateString()
  eventDate: string;

  @ApiPropertyOptional({ enum: ['system', 'admin', 'payment'] })
  @IsOptional()
  @IsString()
  triggeredBy?: string;
}
