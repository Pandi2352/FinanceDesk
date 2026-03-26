# FinanceDesk — Loan Restructuring Module

## Overview

When borrowers face financial difficulties and cannot maintain their current payment schedule, the admin can restructure the loan instead of marking it as defaulted. This preserves the lending relationship and improves recovery rates.

---

## Restructure Types

| # | Type | What Changes | When to Use |
|---|------|-------------|-------------|
| 1 | **Extend Duration** | More days/weeks added, daily payment reduces automatically | Borrower needs more time but can still pay smaller amounts |
| 2 | **Reduce Installment** | Lower daily/weekly/monthly amount, duration extends automatically | Borrower's income dropped temporarily |
| 3 | **Change Interest Rate** | New rate applied, balance recalculated for remaining period | Market conditions changed or relationship-based adjustment |
| 4 | **Pause Loan** | Collection frozen for N days, end date shifts by same days | Borrower has emergency (medical, family), temporarily unable to pay |

---

## Restructure Logic

### 1. Extend Duration

```
Input: extra_days
new_total_remaining_days = current_remaining_days + extra_days
new_daily_payment = remaining_balance / new_total_remaining_days
new_end_date = current_end_date + extra_days
```

**Example:**
```
Balance: ₹38,000
Current remaining: 7 days
Daily payment: ₹500
Extra days: 30

New remaining: 37 days
New daily: ₹38,000 / 37 = ₹1,027
New end date: +30 days
```

### 2. Reduce Installment

```
Input: new_daily_amount (must be < current)
new_total_days = remaining_balance / new_daily_amount
new_end_date = today + new_total_days
```

**Example:**
```
Balance: ₹38,000
Old daily: ₹500
New daily: ₹350

New duration: ₹38,000 / ₹350 = 109 days
New end date: today + 109 days
```

### 3. Change Interest Rate

```
Input: new_rate
old_daily_interest = (loan_amount / 10000) × old_rate
new_daily_interest = (loan_amount / 10000) × new_rate
interest_diff = (new_daily_interest - old_daily_interest) × remaining_days
new_balance = current_balance + interest_diff
new_daily_payment = new_balance / remaining_days
```

**Example:**
```
Loan: ₹50,000 | Old rate: ₹100/₹10K | New rate: ₹80/₹10K
Old daily interest: ₹500 | New: ₹400
Remaining: 7 days
Interest diff: (400-500) × 7 = -₹700
New balance: ₹38,000 - ₹700 = ₹37,300
```

### 4. Pause Loan

```
Input: pause_days
new_end_date = current_end_date + pause_days
loan_status = 'paused' (during pause period)
collection = frozen (no daily/weekly collection during pause)
```

**Note:** Balance does NOT change during pause. Interest may or may not accrue depending on admin's choice.

---

## Database Schema

### loan_restructure_history

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,
  restructure_type: 'extend_duration' | 'reduce_installment' | 'change_interest' | 'pause_loan',

  // Before values
  before: {
    daily_amount: number,
    weekly_amount: number,
    monthly_amount: number,
    interest_rate: number,
    duration: number,
    end_date: Date,
    balance: number,
  },

  // After values
  after: {
    daily_amount: number,
    weekly_amount: number,
    monthly_amount: number,
    interest_rate: number,
    duration: number,
    end_date: Date,
    balance: number,
  },

  // Restructure specific
  extra_days: number,           // for extend_duration
  new_installment: number,      // for reduce_installment
  new_rate: number,             // for change_interest
  pause_days: number,           // for pause_loan
  pause_start: Date,            // for pause_loan
  pause_end: Date,              // for pause_loan

  reason: string,               // mandatory — why restructured
  done_by: ObjectId,            // admin who did it
  created_at: Date,
}
```

**Indexes:** `loan_id`, `created_at`

---

## API Endpoints

### POST /api/loans/:id/restructure

**Request:**
```json
{
  "restructure_type": "extend_duration",
  "extra_days": 30,
  "reason": "Borrower requested more time due to medical emergency"
}
```

**Response:**
```json
{
  "message": "Loan restructured successfully",
  "before": {
    "daily_amount": 500,
    "end_date": "2026-04-01",
    "remaining_days": 7
  },
  "after": {
    "daily_amount": 1027,
    "end_date": "2026-05-01",
    "remaining_days": 37
  }
}
```

### GET /api/loans/:id/restructure-history

Returns all restructure records for a loan, sorted by date.

---

## UI Flow

1. Admin opens Loan Details page
2. Clicks **"Restructure"** button in header
3. Sees current loan summary (amount, balance, daily payment, remaining days)
4. Selects restructure type (4 options as cards)
5. Enters type-specific input (extra days / new installment / new rate / pause days)
6. Enters mandatory **reason**
7. Sees **before vs after preview table** (all changed values side by side)
8. Clicks **"Apply Restructure"**
9. System updates loan record + creates restructure history entry
10. Redirects back to Loan Details with toast

---

## Business Rules

1. **Only active loans** can be restructured
2. **Closed loans** cannot be restructured
3. **Reason is mandatory** — creates audit trail
4. **Restructure history** is stored permanently — admin can see all past changes
5. **Paused loans** resume automatically after pause period ends
6. **Multiple restructures** are allowed on the same loan
7. **Reduce installment** cannot set amount to 0 or negative
8. **Extend duration** cannot exceed 365 additional days
9. **Pause** cannot exceed 90 days

---

## Important Notes for TN Finance

- Restructuring is **very common** in Tamil Nadu private lending
- Finance owners prefer to restructure rather than lose the borrower
- The reason field helps track patterns (which borrowers keep requesting restructures)
- Pause is used during festivals (Pongal, Diwali) or emergencies
- Multiple small extensions are more common than one large one
