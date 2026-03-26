import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Expense, ExpenseDocument } from './schemas/expense.schema';
import { CreateExpenseDto } from './dto/create-expense.dto';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
  ) {}

  async create(createExpenseDto: CreateExpenseDto, userId: string): Promise<Expense> {
    const expense = new this.expenseModel({
      ...createExpenseDto,
      createdBy: userId,
    });
    return expense.save();
  }

  async findAll(query: any = {}): Promise<Expense[]> {
    const filter: any = {};
    if (query.category && query.category !== 'All') filter.category = query.category;
    if (query.fromDate || query.toDate) {
      filter.date = {};
      if (query.fromDate) filter.date.$gte = query.fromDate;
      if (query.toDate) filter.date.$lte = query.toDate;
    }
    
    return this.expenseModel.find(filter)
      .populate('createdBy', 'name')
      .sort({ date: -1, createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Expense> {
    const expense = await this.expenseModel.findById(id).populate('createdBy', 'name').exec();
    if (!expense) throw new NotFoundException('Expense not found');
    return expense;
  }

  async update(id: string, updateDto: any): Promise<Expense> {
    const expense = await this.expenseModel.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    if (!expense) throw new NotFoundException('Expense not found');
    return expense;
  }

  async remove(id: string): Promise<any> {
    const result = await this.expenseModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Expense not found');
    return result;
  }

  async getStats(): Promise<any> {
    const expenses = await this.expenseModel.find().exec();
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const today = new Date();
    const currentMonth = today.toISOString().slice(0, 7); // YYYY-MM
    
    const thisMonth = expenses
      .filter(e => e.date.startsWith(currentMonth))
      .reduce((sum, e) => sum + e.amount, 0);

    const categoryTotals = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      thisMonth,
      categoryTotals,
      count: expenses.length,
    };
  }
}
