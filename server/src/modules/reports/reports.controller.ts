import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Reports')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('daily')
  @ApiOperation({ summary: 'Daily report — collections, loans, expenses for a date' })
  getDailyReport(@Query('date') date?: string) {
    return this.reportsService.getDailyReport(date);
  }

  @Get('monthly')
  @ApiOperation({ summary: 'Monthly report — aggregated with weekly breakdown' })
  getMonthlyReport(@Query('month') month?: string, @Query('year') year?: string) {
    return this.reportsService.getMonthlyReport(month, year);
  }

  @Get('pending-loans')
  @ApiOperation({ summary: 'All loans with pending balance' })
  getPendingLoans() {
    return this.reportsService.getPendingLoans();
  }

  @Get('loan-history/:borrowerId')
  @ApiOperation({ summary: 'Complete loan + payment history for a borrower' })
  getBorrowerHistory(@Param('borrowerId') borrowerId: string) {
    return this.reportsService.getBorrowerHistory(borrowerId);
  }
}
