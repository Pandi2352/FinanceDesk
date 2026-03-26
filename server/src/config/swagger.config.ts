import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle(process.env.SWAGGER_TITLE || 'FinanceDesk API')
  .setDescription(
    process.env.SWAGGER_DESCRIPTION ||
      'Tamil Nadu Private Finance Management System — Borrowers, Loans, Payments, Collections, Reports',
  )
  .setVersion(process.env.SWAGGER_VERSION || '1.0')
  .addBearerAuth(
    { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    'access-token',
  )
  .addTag('Auth', 'Authentication endpoints')
  .addTag('Users', 'User management')
  .addTag('Borrowers', 'Borrower CRUD & documents')
  .addTag('Loans', 'Loan creation & management')
  .addTag('Payments', 'Payment recording & history')
  .addTag('Expenses', 'Business expense tracking')
  .addTag('Dashboard', 'Dashboard summary & charts')
  .addTag('Reports', 'Daily, monthly, pending reports')
  .addTag('Calculator', 'Interest calculation & simulation')
  .build();
