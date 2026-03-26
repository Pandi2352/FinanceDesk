# FinanceDesk — Interest Calculator Module

## Overview

The Interest Calculator is a standalone tool for Tamil Nadu private finance owners to instantly compute loan costs, compare rates, generate payment schedules, and preview profits — all **before creating a loan**.

This module serves as both a **calculator tool** and a **simulation engine**.

---

## Supported Interest Types (Tamil Nadu Finance)

| # | Type | Code | Description | Common Usage |
|---|------|------|-------------|--------------|
| 1 | Monthly Interest | `monthly` | Fixed % per month on principal | Most common TN lending |
| 2 | Daily Meter Interest | `daily_meter` | ₹ per ₹10,000 per day | Kandu vatti / meter vatti |
| 3 | Weekly Interest | `weekly` | Fixed % per week on principal | Sunday/Monday collection |
| 4 | Flat Interest | `flat` | One-time % on full principal | Short-term hand loans |
| 5 | Advance Interest | `advance` | Interest deducted before disbursing | Very common in TN |

---

## Formulas

### 1. Monthly Interest
```
monthly_interest = loan_amount × (interest_rate / 100)
total_interest   = monthly_interest × duration_months
total_payable    = loan_amount + total_interest
monthly_payment  = total_payable / duration_months
```

**Example:**
```
Loan: ₹1,00,000 | Rate: 5% | Duration: 6 months

monthly_interest = 1,00,000 × 0.05 = ₹5,000
total_interest   = 5,000 × 6 = ₹30,000
total_payable    = 1,30,000
monthly_payment  = 1,30,000 / 6 = ₹21,667
```

### 2. Daily Meter Interest
```
daily_interest   = (loan_amount / 10000) × rate_per_10k
total_interest   = daily_interest × duration_days
total_payable    = loan_amount + total_interest
daily_payment    = total_payable / duration_days
```

**Example:**
```
Loan: ₹50,000 | Rate: ₹100 per ₹10K/day | Duration: 60 days

daily_interest = (50,000 / 10,000) × 100 = 5 × 100 = ₹500
total_interest = 500 × 60 = ₹30,000
total_payable  = 80,000
daily_payment  = 80,000 / 60 = ₹1,333
```

### 3. Weekly Interest
```
weekly_interest  = loan_amount × (interest_rate / 100)
total_interest   = weekly_interest × duration_weeks
total_payable    = loan_amount + total_interest
weekly_payment   = total_payable / duration_weeks
```

**Example:**
```
Loan: ₹1,00,000 | Rate: 2%/week | Duration: 10 weeks

weekly_interest = 1,00,000 × 0.02 = ₹2,000
total_interest  = 2,000 × 10 = ₹20,000
total_payable   = 1,20,000
weekly_payment  = 1,20,000 / 10 = ₹12,000
```

### 4. Flat Interest
```
total_interest   = loan_amount × (interest_rate / 100)
total_payable    = loan_amount + total_interest
```

**Example:**
```
Loan: ₹2,00,000 | Flat Rate: 20%

total_interest = 2,00,000 × 0.20 = ₹40,000
total_payable  = 2,40,000
```

### 5. Advance Interest
```
advance_interest = loan_amount × (interest_rate / 100)
disbursed_amount = loan_amount - advance_interest
total_payable    = loan_amount (borrower repays full amount)
profit           = advance_interest
```

**Example:**
```
Loan: ₹1,00,000 | Advance Rate: 20%

advance_interest = 1,00,000 × 0.20 = ₹20,000
cash_given       = 1,00,000 - 20,000 = ₹80,000
borrower_repays  = ₹1,00,000
profit           = ₹20,000
```

---

## Calculator Input Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `loan_amount` | number | Yes | Principal amount in ₹ |
| `interest_type` | enum | Yes | monthly / daily_meter / weekly / flat / advance |
| `interest_rate` | number | Yes | Rate value (% or ₹ per ₹10K depending on type) |
| `duration` | number | Yes | Duration value |
| `duration_type` | enum | Yes | days / weeks / months |
| `advance_deduction` | number | No | Advance amount deducted (₹) |
| `collection_type` | enum | No | daily / weekly / monthly / end_payment |
| `start_date` | date | No | Loan start date for schedule generation |

---

## Calculator Output

| Field | Description |
|-------|-------------|
| `total_interest` | Total interest over full duration |
| `total_payable` | loan_amount + total_interest |
| `disbursed_amount` | Actual cash given (after advance deduction) |
| `daily_payment` | If collection is daily |
| `weekly_payment` | If collection is weekly |
| `monthly_payment` | If collection is monthly |
| `profit` | total_interest (or advance_interest for advance type) |
| `end_date` | Calculated from start_date + duration |
| `schedule[]` | Array of payment schedule entries |

---

## Collection Amount Calculation

```
Daily:   daily_payment   = total_payable / duration_days
Weekly:  weekly_payment  = total_payable / duration_weeks
Monthly: monthly_payment = total_payable / duration_months
```

---

## Payment Schedule Generation

### Daily Schedule
```typescript
for (day = 1; day <= duration_days; day++) {
  schedule.push({
    period: day,
    date: start_date + day,
    amount: daily_payment,
    type: 'installment',
    cumulative: daily_payment * day
  });
}
```

### Weekly Schedule
```typescript
for (week = 1; week <= duration_weeks; week++) {
  schedule.push({
    period: week,
    date: start_date + (week * 7),
    amount: weekly_payment,
    type: 'installment',
    cumulative: weekly_payment * week
  });
}
```

### Monthly Schedule (Interest + Principal)
```typescript
for (month = 1; month <= duration_months; month++) {
  schedule.push({
    period: month,
    date: start_date + (month * 30),
    amount: monthly_interest,
    type: 'interest',
  });
}
schedule.push({
  period: duration_months + 1,
  date: end_date,
  amount: loan_amount,
  type: 'principal',
});
```

---

## API Specification

### POST /api/loan/calculate

**Request:**
```json
{
  "loan_amount": 100000,
  "interest_type": "monthly",
  "interest_rate": 5,
  "duration": 6,
  "duration_type": "months",
  "collection_type": "monthly",
  "start_date": "2026-03-25"
}
```

**Response:**
```json
{
  "total_interest": 30000,
  "total_payable": 130000,
  "disbursed_amount": 100000,
  "monthly_payment": 21667,
  "profit": 30000,
  "end_date": "2026-09-25",
  "schedule": [
    { "period": 1, "date": "2026-04-25", "amount": 5000, "type": "interest", "cumulative": 5000 },
    { "period": 2, "date": "2026-05-25", "amount": 5000, "type": "interest", "cumulative": 10000 },
    { "period": 3, "date": "2026-06-25", "amount": 5000, "type": "interest", "cumulative": 15000 },
    { "period": 4, "date": "2026-07-25", "amount": 5000, "type": "interest", "cumulative": 20000 },
    { "period": 5, "date": "2026-08-25", "amount": 5000, "type": "interest", "cumulative": 25000 },
    { "period": 6, "date": "2026-09-25", "amount": 5000, "type": "interest", "cumulative": 30000 },
    { "period": 7, "date": "2026-09-25", "amount": 100000, "type": "principal", "cumulative": 130000 }
  ]
}
```

### POST /api/loan/compare

**Request:**
```json
{
  "loan_amount": 100000,
  "interest_type": "monthly",
  "duration": 6,
  "duration_type": "months",
  "rates": [3, 4, 5, 6, 8]
}
```

**Response:**
```json
{
  "comparisons": [
    { "rate": 3, "interest": 18000, "total_payable": 118000, "monthly_payment": 19667 },
    { "rate": 4, "interest": 24000, "total_payable": 124000, "monthly_payment": 20667 },
    { "rate": 5, "interest": 30000, "total_payable": 130000, "monthly_payment": 21667 },
    { "rate": 6, "interest": 36000, "total_payable": 136000, "monthly_payment": 22667 },
    { "rate": 8, "interest": 48000, "total_payable": 148000, "monthly_payment": 24667 }
  ]
}
```

---

## Backend Service

**File:** `backend/src/loan/interest-calculator.service.ts`

```typescript
@Injectable()
export class InterestCalculatorService {

  calculateLoan(data: CalculateLoanDto): LoanCalculationResult {
    switch (data.interest_type) {
      case 'monthly':     return this.calcMonthly(data);
      case 'daily_meter': return this.calcDailyMeter(data);
      case 'weekly':      return this.calcWeekly(data);
      case 'flat':        return this.calcFlat(data);
      case 'advance':     return this.calcAdvance(data);
    }
  }

  generateSchedule(data: CalculateLoanDto, result: LoanCalculationResult): ScheduleEntry[] {
    // Generate payment-by-payment schedule
  }

  compareRates(data: CompareRatesDto): ComparisonResult[] {
    // Run calculateLoan for each rate and return array
  }
}
```

---

## UI Features

### 1. Live Calculator
- Enter loan details → instantly see results
- No "Calculate" button needed — results update as you type

### 2. Rate Comparison Tool
- Enter multiple rates → see side-by-side comparison table
- Visual bar chart showing interest differences
- Highlight best rate

### 3. Payment Schedule Generator
- Full period-by-period breakdown
- Shows: Period, Date, Amount, Type (interest/principal/installment), Cumulative total
- Exportable / printable

### 4. Profit Preview
- Shows profit for each rate
- Helps finance owners decide optimal rate

### 5. Smart Features
- **Meter interest helper**: Shows "₹X per day" in real-time
- **Advance deduction preview**: Shows actual cash given
- **Collection day calculator**: For weekly loans, shows which days are collection days
- **Quick presets**: Common TN rates (3%, 5%, 8%, 10%) as one-click buttons

---

## Database Table: loan_schedule

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,
  period: number,           // 1, 2, 3...
  due_date: Date,           // When payment is due
  amount: number,           // Expected payment amount
  type: 'interest' | 'principal' | 'installment',
  status: 'pending' | 'paid' | 'missed' | 'partial',
  paid_amount: number,      // Actual amount paid
  paid_date: Date,          // When actually paid
  notes: string,
  created_at: Date
}
```

**Indexes:** `loan_id`, `due_date`, `status`

---

## Notes for Implementation

1. **All calculations happen client-side first** for instant feedback
2. **Server recalculates on loan creation** to prevent manipulation
3. **Schedule is generated on loan creation** and stored in DB
4. **Schedule status updates** when payments are recorded
5. **Overdue detection** runs against schedule due_dates
6. **Profit = total_interest** for all types except advance (where profit = advance_amount)
