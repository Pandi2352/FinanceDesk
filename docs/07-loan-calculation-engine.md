# FinanceDesk — Loan Calculation Engine

## Overview

The Loan Calculation Engine is the core service that computes interest, total payable amounts, disbursed amounts, and payment schedules for all supported loan types.

Service: `LoanCalculatorService` (NestJS injectable)
Location: `backend/src/loan/loan-calculator.service.ts`

---

## Supported Interest Types

| Type | Enum Value | Description |
|------|-----------|-------------|
| Monthly Flat | `MONTHLY_FLAT` | Fixed monthly interest on principal |
| Daily Interest | `DAILY` | Fixed daily interest amount |
| Weekly Collection | `WEEKLY_COLLECTION` | Total split into equal weekly payments |
| Advance Interest | `ADVANCE` | Interest deducted upfront from principal |
| Bullet Loan | `BULLET` | Interest paid monthly, principal at end |
| Custom | `CUSTOM` | Owner sets the total return amount |

---

## Calculation Details

### 1. Monthly Flat Interest

Most common in private finance. Interest calculated on full principal every month.

**Inputs:**
- `loan_amount` — Principal
- `interest_rate` — Monthly rate in percentage
- `duration_months` — Number of months

**Formulas:**
```
monthly_interest = loan_amount × (interest_rate / 100)
total_interest   = monthly_interest × duration_months
total_payable    = loan_amount + total_interest
disbursed_amount = loan_amount
```

**Example:**
```
Loan: ₹1,00,000 | Rate: 5% | Duration: 6 months

monthly_interest = 1,00,000 × 0.05 = ₹5,000
total_interest   = 5,000 × 6 = ₹30,000
total_payable    = 1,00,000 + 30,000 = ₹1,30,000
```

**Payment Pattern:**
- Monthly: ₹5,000 (interest)
- Final month: ₹5,000 (interest) + ₹1,00,000 (principal)

---

### 2. Daily Interest

Used for short-term loans. A fixed amount charged per day.

**Inputs:**
- `loan_amount` — Principal
- `daily_interest` — Fixed daily interest amount (₹)
- `duration_days` — Number of days

**Formulas:**
```
total_interest   = daily_interest × duration_days
total_payable    = loan_amount + total_interest
disbursed_amount = loan_amount
```

**Example:**
```
Loan: ₹50,000 | Daily Interest: ₹200 | Duration: 30 days

total_interest = 200 × 30 = ₹6,000
total_payable  = 50,000 + 6,000 = ₹56,000
```

---

### 3. Weekly Collection

Total amount (principal + interest) divided into equal weekly installments.

**Inputs:**
- `loan_amount` — Principal
- `interest_rate` — Total interest percentage
- `duration_weeks` — Number of weeks

**Formulas:**
```
total_interest   = loan_amount × (interest_rate / 100)
total_payable    = loan_amount + total_interest
weekly_payment   = total_payable / duration_weeks
disbursed_amount = loan_amount
```

**Example:**
```
Loan: ₹1,00,000 | Rate: 10% | Duration: 20 weeks

total_interest = 1,00,000 × 0.10 = ₹10,000
total_payable  = 1,00,000 + 10,000 = ₹1,10,000
weekly_payment = 1,10,000 / 20 = ₹5,500
```

---

### 4. Advance Interest

Interest deducted before disbursing the loan. Borrower receives reduced amount.

**Inputs:**
- `loan_amount` — Principal (on paper)
- `interest_rate` — Advance interest percentage

**Formulas:**
```
advance_interest = loan_amount × (interest_rate / 100)
disbursed_amount = loan_amount - advance_interest
total_payable    = loan_amount  (borrower repays full principal)
total_interest   = advance_interest
```

**Example:**
```
Loan: ₹1,00,000 | Rate: 10%

advance_interest = 1,00,000 × 0.10 = ₹10,000
disbursed_amount = 1,00,000 - 10,000 = ₹90,000
total_payable    = ₹1,00,000

Borrower receives ₹90,000, repays ₹1,00,000
```

---

### 5. Bullet Loan

Borrower pays only interest monthly. Principal + remaining interest paid as lump sum at the end.

**Inputs:**
- `loan_amount` — Principal
- `interest_rate` — Monthly rate in percentage
- `duration_months` — Number of months

**Formulas:**
```
monthly_interest = loan_amount × (interest_rate / 100)
total_interest   = monthly_interest × duration_months
final_payment    = loan_amount + total_interest
disbursed_amount = loan_amount
```

**Example:**
```
Loan: ₹1,00,000 | Rate: 4% | Duration: 5 months

monthly_interest = 1,00,000 × 0.04 = ₹4,000
total_interest   = 4,000 × 5 = ₹20,000
final_payment    = 1,00,000 + 20,000 = ₹1,20,000
```

**Payment Pattern:**
- Month 1-5: ₹4,000 (interest only)
- End: ₹1,00,000 (principal) — or ₹1,20,000 as lump sum

---

### 6. Custom Loan

Owner decides the total return amount. System calculates implied interest.

**Inputs:**
- `loan_amount` — Principal
- `custom_total` — Total amount borrower must return

**Formulas:**
```
total_interest   = custom_total - loan_amount
total_payable    = custom_total
disbursed_amount = loan_amount
```

**Example:**
```
Loan: ₹1,00,000 | Custom Total: ₹1,25,000

total_interest = 1,25,000 - 1,00,000 = ₹25,000
total_payable  = ₹1,25,000
```

---

## Payment Schedule Generation

### Monthly Flat / Bullet Schedule

```typescript
generateMonthlySchedule(loanAmount, interestRate, months) {
  const monthlyInterest = loanAmount * (interestRate / 100);
  const schedule = [];

  for (let i = 1; i <= months; i++) {
    schedule.push({
      month: i,
      interest: monthlyInterest,
      payment: monthlyInterest,
    });
  }

  // Final principal payment
  schedule.push({
    month: months + 1,
    payment: loanAmount,
    type: 'principal',
  });

  return schedule;
}
```

### Weekly Collection Schedule

```typescript
generateWeeklySchedule(totalPayable, weeks) {
  const weeklyPayment = totalPayable / weeks;
  const schedule = [];

  for (let i = 1; i <= weeks; i++) {
    schedule.push({
      week: i,
      payment: weeklyPayment,
    });
  }

  return schedule;
}
```

### Daily Interest Schedule

```typescript
generateDailySchedule(loanAmount, dailyInterest, days) {
  return {
    daily_payment: dailyInterest,
    total_days: days,
    total_interest: dailyInterest * days,
    final_payment: loanAmount,
  };
}
```

---

## Balance Calculation

After each payment, the system updates the loan balance:

```typescript
calculateRemainingBalance(totalPayable, payments) {
  const totalPaid = payments.reduce((sum, p) => sum + p, 0);
  return {
    totalPaid,
    remaining: totalPayable - totalPaid,
  };
}
```

---

## Overdue Detection

Run periodically (or on-demand when viewing loans):

```typescript
isOverdue(loan) {
  return new Date() > new Date(loan.end_date) && loan.remaining_balance > 0;
}
```

---

## Loan Simulation (Profit Preview)

Compare profits at different rates without creating a loan:

```typescript
simulateComparison(loanAmount, durationMonths, rates) {
  return rates.map(rate => {
    const monthlyInterest = loanAmount * (rate / 100);
    const totalInterest = monthlyInterest * durationMonths;
    return {
      rate,
      totalInterest,
      totalPayable: loanAmount + totalInterest,
    };
  });
}
```

**Example Output:**
```
Loan: ₹1,00,000 | Duration: 6 months

Rate 3% → Interest ₹18,000 → Total ₹1,18,000
Rate 4% → Interest ₹24,000 → Total ₹1,24,000
Rate 5% → Interest ₹30,000 → Total ₹1,30,000
Rate 6% → Interest ₹36,000 → Total ₹1,36,000
```

---

## Profit Calculation

Global profit for the finance business:

```
gross_profit    = total_collected - total_loan_given
net_profit      = gross_profit - total_expenses
profit_margin   = (net_profit / total_loan_given) × 100
```
