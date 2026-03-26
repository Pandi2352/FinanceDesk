import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IntelligenceService } from './intelligence.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Intelligence')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('intelligence')
export class IntelligenceController {
  constructor(private readonly intelligenceService: IntelligenceService) {}

  @Get()
  @ApiOperation({ summary: 'Get full intelligence dashboard — all insights' })
  getAll() {
    return this.intelligenceService.getAll();
  }

  @Get('summary')
  @ApiOperation({ summary: 'Intelligence summary stats' })
  getSummary() {
    return this.intelligenceService.getSummaryStats();
  }

  @Get('most-active')
  @ApiOperation({ summary: 'Top 5 most active borrowers' })
  getMostActive() {
    return this.intelligenceService.getMostActiveBorrowers();
  }

  @Get('high-risk')
  @ApiOperation({ summary: 'High risk loans with risk scores' })
  getHighRisk() {
    return this.intelligenceService.getHighRiskLoans();
  }

  @Get('top-profit')
  @ApiOperation({ summary: 'Top profit-generating loans' })
  getTopProfit() {
    return this.intelligenceService.getTopProfitLoans();
  }

  @Get('closing-soon')
  @ApiOperation({ summary: 'Loans closing within 30 days' })
  getClosingSoon() {
    return this.intelligenceService.getLoansClosingSoon();
  }

  @Get('likely-defaults')
  @ApiOperation({ summary: 'Loans likely to default based on payment patterns' })
  getLikelyDefaults() {
    return this.intelligenceService.getLikelyDefaults();
  }
}
