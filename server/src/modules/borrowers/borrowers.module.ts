import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BorrowersService } from './borrowers.service';
import { BorrowersController } from './borrowers.controller';
import { Borrower, BorrowerSchema } from './schemas/borrower.schema';
import { Loan, LoanSchema } from '../loans/schemas/loan.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Borrower.name, schema: BorrowerSchema },
      { name: Loan.name, schema: LoanSchema },
    ]),
  ],
  controllers: [BorrowersController],
  providers: [BorrowersService],
  exports: [BorrowersService],
})
export class BorrowersModule {}
