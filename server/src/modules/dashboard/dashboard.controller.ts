import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Dashboard')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get dashboard summary with all key metrics' })
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('recent-loans')
  @ApiOperation({ summary: 'Get last 5 recently created loans' })
  getRecentLoans() {
    return this.dashboardService.getRecentLoans();
  }

  @Get('overdue-loans')
  @ApiOperation({ summary: 'Get top 10 overdue loans for dashboard' })
  getOverdueLoans() {
    return this.dashboardService.getOverdueLoans();
  }

  @Get('collection-chart')
  @ApiOperation({ summary: 'Get collection chart data (week/month)' })
  getCollectionChart(@Query('period') period?: string) {
    return this.dashboardService.getCollectionChart(period || 'week');
  }
}
