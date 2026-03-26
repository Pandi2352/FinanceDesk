import { v4 as uuidv4 } from 'uuid';

/**
 * Generate a UUID v4
 */
export function generateUUID(): string {
  return uuidv4();
}

/**
 * Generate a prefixed code for entities
 * Example: generateCode('BORR') => 'BORR-2026-A3F8'
 */
export function generateCode(prefix: string): string {
  const year = new Date().getFullYear();
  const short = uuidv4().split('-')[0].toUpperCase().slice(0, 4);
  return `${prefix}-${year}-${short}`;
}

/**
 * Generate a loan ID
 * Example: 'LN-2026-B7E2'
 */
export function generateLoanId(): string {
  return generateCode('LN');
}

/**
 * Generate a borrower code
 * Example: 'BORR-2026-C1D4'
 */
export function generateBorrowerCode(): string {
  return generateCode('BORR');
}

/**
 * Generate a payment reference
 * Example: 'PAY-2026-E5F6'
 */
export function generatePaymentRef(): string {
  return generateCode('PAY');
}
