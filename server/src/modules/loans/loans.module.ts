import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LoansService } from './loans.service';
import { LoanTimelineService } from './loan-timeline.service';
import { LoanRestructureService } from './loan-restructure.service';
import { LoansController } from './loans.controller';
import { Loan, LoanSchema } from './schemas/loan.schema';
import { LoanTimeline, LoanTimelineSchema } from './schemas/loan-timeline.schema';
import { LoanRestructure, LoanRestructureSchema } from './schemas/loan-restructure.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Loan.name, schema: LoanSchema },
      { name: LoanTimeline.name, schema: LoanTimelineSchema },
      { name: LoanRestructure.name, schema: LoanRestructureSchema },
    ]),
  ],
  providers: [LoansService, LoanTimelineService, LoanRestructureService],
  controllers: [LoansController],
  exports: [LoansService, LoanTimelineService, LoanRestructureService],
})
export class LoansModule {}
