import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LoansService } from './loans.service';
import { LoanTimelineService } from './loan-timeline.service';
import { LoanRestructureService } from './loan-restructure.service';
import { CreateLoanDto } from './dto/create-loan.dto';
import { CreateTimelineDto } from './dto/create-timeline.dto';
import { CreateRestructureDto } from './dto/create-restructure.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Loans')
@ApiBearerAuth('access-token')
@Controller('loans')
@UseGuards(JwtAuthGuard)
export class LoansController {
  constructor(
    private readonly loansService: LoansService,
    private readonly timelineService: LoanTimelineService,
    private readonly restructureService: LoanRestructureService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new loan' })
  create(@Body() createLoanDto: CreateLoanDto, @Req() req: any) {
    return this.loansService.create(createLoanDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List all loans with filters' })
  findAll(
    @Query('status') status?: string,
    @Query('borrowerId') borrowerId?: string,
  ) {
    return this.loansService.findAll({ status, borrowerId });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get loan statistics' })
  getStats() {
    return this.loansService.getStats();
  }

  @Get('borrower/:borrowerId')
  @ApiOperation({ summary: 'Get loans by borrower' })
  findByBorrower(@Param('borrowerId') id: string) {
    return this.loansService.findByBorrower(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get loan by ID' })
  findOne(@Param('id') id: string) {
    return this.loansService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update loan' })
  update(@Param('id') id: string, @Body() updateLoanDto: any) {
    return this.loansService.update(id, updateLoanDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete loan' })
  remove(@Param('id') id: string) {
    return this.loansService.remove(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update loan status' })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.loansService.updateStatus(id, status);
  }

  // ─── Timeline Endpoints ───

  @Get(':id/timeline')
  @ApiOperation({ summary: 'Get loan timeline events' })
  getTimeline(@Param('id') id: string, @Query('type') eventType?: string) {
    return this.timelineService.findByLoan(id, eventType);
  }

  @Get(':id/timeline/stats')
  @ApiOperation({ summary: 'Get timeline stats for a loan' })
  getTimelineStats(@Param('id') id: string) {
    return this.timelineService.getStats(id);
  }

  @Post(':id/timeline')
  @ApiOperation({ summary: 'Add a timeline event manually' })
  addTimelineEvent(@Param('id') id: string, @Body() dto: CreateTimelineDto, @Req() req: any) {
    dto.loanId = id;
    return this.timelineService.create(dto, req.user?.id);
  }

  // ─── Restructure Endpoints ───

  @Post(':id/restructure')
  @ApiOperation({ summary: 'Restructure a loan' })
  restructureLoan(@Param('id') id: string, @Body() dto: CreateRestructureDto, @Req() req: any) {
    return this.restructureService.restructure(id, dto, req.user?.id);
  }

  @Get(':id/restructure-history')
  @ApiOperation({ summary: 'Get restructure history for a loan' })
  getRestructureHistory(@Param('id') id: string) {
    return this.restructureService.getHistory(id);
  }
}
