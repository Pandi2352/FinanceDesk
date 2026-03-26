import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RecoveryService } from './recovery.service';
import { CreateFollowupDto, UpdateRecoveryStatusDto } from './dto/create-followup.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Recovery')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('recovery')
export class RecoveryController {
  constructor(private readonly recoveryService: RecoveryService) {}

  @Get('overdue')
  @ApiOperation({ summary: 'Get all overdue loans with stats' })
  getOverdueLoans(
    @Query('status') status?: string,
    @Query('sort') sort?: string,
  ) {
    return this.recoveryService.getOverdueLoans({ status, sort });
  }

  @Get('borrower/:borrowerId')
  @ApiOperation({ summary: 'Get recovery details for a borrower' })
  getBorrowerRecovery(@Param('borrowerId') borrowerId: string) {
    return this.recoveryService.getBorrowerRecovery(borrowerId);
  }

  @Get('borrower/:borrowerId/followups')
  @ApiOperation({ summary: 'Get follow-up history for a borrower' })
  getFollowups(@Param('borrowerId') borrowerId: string) {
    return this.recoveryService.getFollowups(borrowerId);
  }

  @Post('followup')
  @ApiOperation({ summary: 'Record a follow-up action' })
  createFollowup(@Body() dto: CreateFollowupDto, @Req() req: any) {
    return this.recoveryService.createFollowup(dto, req.user?.id);
  }

  @Put(':loanId/status')
  @ApiOperation({ summary: 'Update recovery status on a loan' })
  updateStatus(@Param('loanId') loanId: string, @Body() dto: UpdateRecoveryStatusDto) {
    return this.recoveryService.updateLoanRecoveryStatus(loanId, dto.status);
  }
}
