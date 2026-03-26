import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { LoanTimeline, LoanTimelineDocument } from './schemas/loan-timeline.schema';
import { CreateTimelineDto } from './dto/create-timeline.dto';

@Injectable()
export class LoanTimelineService {
  constructor(
    @InjectModel(LoanTimeline.name) private timelineModel: Model<LoanTimelineDocument>,
  ) {}

  async create(dto: CreateTimelineDto, userId?: string): Promise<LoanTimelineDocument> {
    return this.timelineModel.create({
      loan: new Types.ObjectId(dto.loanId),
      eventType: dto.eventType,
      title: dto.title,
      description: dto.description,
      amount: dto.amount,
      balanceAfter: dto.balanceAfter,
      meta: dto.meta,
      eventDate: new Date(dto.eventDate),
      triggeredBy: dto.triggeredBy || 'admin',
      createdBy: userId ? new Types.ObjectId(userId) : undefined,
    } as any);
  }

  async findByLoan(loanId: string, eventType?: string): Promise<LoanTimelineDocument[]> {
    const filter: any = { loan: new Types.ObjectId(loanId) };
    if (eventType) filter.eventType = eventType;

    return this.timelineModel
      .find(filter as any)
      .populate('createdBy', 'name')
      .sort({ eventDate: 1, createdAt: 1 })
      .exec();
  }

  async getStats(loanId: string) {
    const events = await this.timelineModel.find({ loan: new Types.ObjectId(loanId) } as any).exec();
    return {
      totalPayments: events.filter(e => ['payment', 'partial_payment', 'full_settlement'].includes(e.eventType)).length,
      totalMissed: events.filter(e => e.eventType === 'missed').length,
      totalRecoveryActions: events.filter(e => ['recovery_call', 'recovery_visit'].includes(e.eventType)).length,
      totalRestructures: events.filter(e => e.eventType === 'restructured').length,
      totalEvents: events.length,
    };
  }

  // Auto-create timeline events for key loan actions
  async logLoanCreated(loanId: string, amount: number, balance: number, meta: string, userId?: string) {
    return this.create({
      loanId,
      eventType: 'loan_created',
      title: 'Loan Created',
      description: 'New loan created in the system',
      amount,
      balanceAfter: balance,
      meta,
      eventDate: new Date().toISOString(),
      triggeredBy: 'admin',
    }, userId);
  }

  async logDisbursed(loanId: string, amount: number, meta: string, userId?: string) {
    return this.create({
      loanId,
      eventType: 'disbursed',
      title: 'Amount Disbursed',
      description: 'Cash given to borrower',
      amount,
      meta,
      eventDate: new Date().toISOString(),
      triggeredBy: 'admin',
    }, userId);
  }

  async logPayment(loanId: string, amount: number, balanceAfter: number, meta: string, userId?: string) {
    return this.create({
      loanId,
      eventType: 'payment',
      title: 'Payment Received',
      description: 'Installment collected',
      amount,
      balanceAfter,
      meta,
      eventDate: new Date().toISOString(),
      triggeredBy: 'payment',
    }, userId);
  }

  async logRestructured(loanId: string, description: string, meta: string, userId?: string) {
    return this.create({
      loanId,
      eventType: 'restructured',
      title: 'Loan Restructured',
      description,
      meta,
      eventDate: new Date().toISOString(),
      triggeredBy: 'admin',
    }, userId);
  }

  async logLoanClosed(loanId: string, userId?: string) {
    return this.create({
      loanId,
      eventType: 'loan_closed',
      title: 'Loan Closed',
      description: 'Loan has been fully settled',
      eventDate: new Date().toISOString(),
      triggeredBy: 'system',
    }, userId);
  }
}
