import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Loan, LoanDocument } from './schemas/loan.schema';
import { LoanRestructure, LoanRestructureDocument } from './schemas/loan-restructure.schema';
import { CreateRestructureDto } from './dto/create-restructure.dto';
import { LoanTimelineService } from './loan-timeline.service';

@Injectable()
export class LoanRestructureService {
  constructor(
    @InjectModel(Loan.name) private loanModel: Model<LoanDocument>,
    @InjectModel(LoanRestructure.name) private restructureModel: Model<LoanRestructureDocument>,
    private readonly timelineService: LoanTimelineService,
  ) {}

  async restructure(loanId: string, dto: CreateRestructureDto, userId?: string) {
    const loan = await this.loanModel.findById(loanId);
    if (!loan) throw new NotFoundException('Loan not found.');
    if (loan.status === 'Closed') throw new BadRequestException('Cannot restructure a closed loan.');

    // Snapshot before
    const before = {
      dailyAmount: loan.dailyAmount,
      weeklyAmount: loan.weeklyAmount,
      monthlyAmount: loan.monthlyAmount,
      interestRate: loan.interestRate,
      durationValue: loan.durationValue,
      endDate: loan.endDate,
      balance: loan.balance,
    };

    const after = { ...before };
    let description = '';

    const remainingDays = Math.max(0, Math.ceil((new Date(loan.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

    switch (dto.restructureType) {
      case 'extend_duration': {
        if (!dto.extraDays || dto.extraDays <= 0) throw new BadRequestException('Extra days must be positive.');
        if (dto.extraDays > 365) throw new BadRequestException('Cannot extend more than 365 days.');

        const totalDays = remainingDays + dto.extraDays;
        const newDaily = loan.balance / totalDays;
        const newEnd = this.addDays(loan.endDate, dto.extraDays);

        after.durationValue = loan.durationValue + dto.extraDays;
        after.dailyAmount = Math.round(newDaily);
        after.endDate = newEnd;

        loan.durationValue = after.durationValue;
        loan.dailyAmount = after.dailyAmount;
        loan.endDate = newEnd;

        description = `Extended by ${dto.extraDays} days. New daily: ₹${after.dailyAmount}`;
        break;
      }

      case 'reduce_installment': {
        if (!dto.newInstallment || dto.newInstallment <= 0) throw new BadRequestException('New installment must be positive.');
        if (dto.newInstallment >= (loan.dailyAmount || loan.weeklyAmount || loan.monthlyAmount))
          throw new BadRequestException('New installment must be less than current.');

        const newTotalDays = Math.ceil(loan.balance / dto.newInstallment);
        const newEnd = this.addDays(new Date().toISOString().split('T')[0], newTotalDays);

        after.dailyAmount = dto.newInstallment;
        after.durationValue = newTotalDays;
        after.endDate = newEnd;

        loan.dailyAmount = dto.newInstallment;
        loan.weeklyAmount = 0;
        loan.monthlyAmount = 0;
        loan.durationValue = newTotalDays;
        loan.endDate = newEnd;

        description = `Installment reduced to ₹${dto.newInstallment}. Duration extended to ${newTotalDays} days`;
        break;
      }

      case 'change_interest': {
        if (!dto.newRate || dto.newRate <= 0) throw new BadRequestException('New rate must be positive.');

        const oldDaily = (loan.loanAmount / 10000) * loan.interestRate;
        const newDaily = (loan.loanAmount / 10000) * dto.newRate;
        const interestDiff = (newDaily - oldDaily) * remainingDays;
        const newBalance = Math.max(0, loan.balance + interestDiff);
        const newDailyPayment = remainingDays > 0 ? Math.round(newBalance / remainingDays) : 0;

        after.interestRate = dto.newRate;
        after.balance = Math.round(newBalance);
        after.dailyAmount = newDailyPayment;

        loan.interestRate = dto.newRate;
        loan.balance = Math.round(newBalance);
        loan.dailyAmount = newDailyPayment;

        description = `Interest changed from ${before.interestRate} to ${dto.newRate}. Balance adjusted to ₹${after.balance}`;
        break;
      }

      case 'pause_loan': {
        if (!dto.pauseDays || dto.pauseDays <= 0) throw new BadRequestException('Pause days must be positive.');
        if (dto.pauseDays > 90) throw new BadRequestException('Cannot pause more than 90 days.');

        const newEnd = this.addDays(loan.endDate, dto.pauseDays);
        after.endDate = newEnd;
        after.durationValue = loan.durationValue + dto.pauseDays;

        loan.endDate = newEnd;
        loan.durationValue = after.durationValue;

        description = `Loan paused for ${dto.pauseDays} days. End date extended to ${newEnd}`;
        break;
      }

      default:
        throw new BadRequestException('Invalid restructure type.');
    }

    await loan.save();

    // Save restructure history
    const history = await this.restructureModel.create({
      loan: new Types.ObjectId(loanId),
      restructureType: dto.restructureType,
      before,
      after,
      extraDays: dto.extraDays,
      newInstallment: dto.newInstallment,
      newRate: dto.newRate,
      pauseDays: dto.pauseDays,
      pauseStart: dto.restructureType === 'pause_loan' ? new Date() : undefined,
      pauseEnd: dto.restructureType === 'pause_loan' ? new Date(this.addDays(new Date().toISOString().split('T')[0], dto.pauseDays!)) : undefined,
      reason: dto.reason,
      doneBy: userId ? new Types.ObjectId(userId) : undefined,
    } as any);

    // Log timeline event
    await this.timelineService.logRestructured(
      loanId,
      description,
      `${dto.restructureType.replace('_', ' ')} · Reason: ${dto.reason}`,
      userId,
    );

    return {
      message: 'Loan restructured successfully',
      before,
      after,
      history,
    };
  }

  async getHistory(loanId: string): Promise<LoanRestructureDocument[]> {
    return this.restructureModel
      .find({ loan: new Types.ObjectId(loanId) } as any)
      .populate('doneBy', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  private addDays(dateStr: string, days: number): string {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  }
}
