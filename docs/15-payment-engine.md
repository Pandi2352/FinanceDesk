# FinanceDesk — Payment Engine Module

## Overview

The Payment Engine is the core daily-use module for Tamil Nadu finance owners. It handles recording payments, tracking balances, detecting overdue loans, managing payment schedules, and providing a complete loan timeline.

---

## Payment Types

| Type | Code | Description | Use Case |
|------|------|-------------|----------|
| EMI / Installment | `emi_payment` | Regular daily/weekly/monthly collection | Most common — daily meter, weekly collection |
| Interest Only | `interest_only` | Pay only interest, principal stays | Monthly interest loans, bullet loans |
| Partial Payment | `partial_payment` | Any custom amount | Borrower pays what they can |
| Full Settlement | `full_settlement` | Clear entire remaining balance | Loan closure |
| Penalty Payment | `penalty_payment` | Late fee or penalty | Overdue recovery |

## Payment Methods

| Method | Code |
|--------|------|
| Cash | `cash` |
| UPI | `upi` |
| Bank Transfer | `bank_transfer` |
| Cheque | `cheque` |

---

## Payment Recording Flow (UI)

### Step 1 — Select Borrower
- Search by name or mobile
- Shows: name, mobile, area, active loans count, total pending amount
- Click to select and proceed

### Step 2 — Select Loan
- Shows borrower header (changeable)
- Lists all active loans for the borrower
- Each loan card shows: Loan ID, type badge, due amount, balance, progress bar, overdue badge
- Click to select loan

### Step 3 — Enter Payment
- **Payment Type** — 5 options as selectable cards (auto-fills amount based on type)
- **Amount** — Pre-filled for EMI/Interest/Full, editable for partial
- **Payment Method** — 4 options as icon cards (Cash, UPI, Bank Transfer, Cheque)
- **Payment Date** — defaults to today
- **Field Collection** (optional) — Collector name, Collection area
- **Notes** — optional remarks

### Live Preview Panel (sticky right side)
Shows in real-time as admin enters amount:
- Payment Amount
- Previous Total Paid
- New Total Paid
- Updated Balance
- Loan Status (Active / Completed)
- Remaining Days
- "Loan will be completed!" celebration if balance reaches 0

---

## Payment Calculation Logic

### Remaining Balance
```
remaining_balance = total_payable - total_paid
```

### After New Payment
```
new_total_paid = total_paid + payment_amount
updated_balance = total_payable - new_total_paid
```

### Loan Completion Check
```
if (updated_balance <= 0) {
  loan_status = 'completed'
  closed_date = payment_date
}
```

### Overdue Detection
```
if (today > next_due_date AND payment_not_made) {
  loan_status = 'overdue'
  overdue_days = today - next_due_date
  overdue_amount = due_amount × overdue_days
}
```

---

## Payment Schedule Tracking

When a loan is created, the system generates a `loan_schedule` table:

### Daily Collection Example
```
Day | Due Date    | Due Amount | Status
1   | 2026-02-01  | ₹500       | Paid
2   | 2026-02-02  | ₹500       | Paid
3   | 2026-02-03  | ₹500       | Missed
4   | 2026-02-04  | ₹500       | Paid
5   | 2026-02-05  | ₹500       | Pending
...
```

### Weekly Collection Example
```
Week | Due Date    | Due Amount | Status
1    | 2026-01-17  | ₹5,500     | Paid
2    | 2026-01-24  | ₹5,500     | Paid
3    | 2026-01-31  | ₹5,500     | Missed
4    | 2026-02-07  | ₹5,500     | Pending
```

Schedule statuses: `pending`, `paid`, `missed`, `overdue`

---

## Database Schema

### loan_payments

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,
  borrower_id: ObjectId,

  payment_amount: number,
  payment_type: 'emi_payment' | 'interest_only' | 'partial_payment' | 'full_settlement' | 'penalty_payment',
  payment_method: 'cash' | 'upi' | 'bank_transfer' | 'cheque',
  payment_date: Date,

  // Balance snapshot
  balance_before: number,
  balance_after: number,
  interest_paid: number,
  principal_paid: number,
  remaining_balance: number,

  // Field collection
  collector_name: string,
  collection_area: string,
  collection_location: string,

  notes: string,
  created_by: ObjectId,
  created_at: Date,
}
```

**Indexes:** `loan_id`, `borrower_id`, `payment_date`, `payment_method`

### loan_schedule

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,

  period: number,          // 1, 2, 3...
  due_date: Date,
  due_amount: number,
  paid_amount: number,
  status: 'pending' | 'paid' | 'missed' | 'overdue',

  payment_id: ObjectId,   // linked payment record (if paid)
  created_at: Date,
}
```

**Indexes:** `loan_id`, `due_date`, `status`

---

## API Endpoints

### POST /api/payments
Record a new payment.

**Request:**
```json
{
  "loan_id": "64c...",
  "payment_amount": 500,
  "payment_type": "emi_payment",
  "payment_method": "cash",
  "payment_date": "2026-03-25",
  "collector_name": "Ravi",
  "collection_area": "T. Nagar",
  "notes": ""
}
```

**Response:**
```json
{
  "id": "64d...",
  "remaining_balance": 37500,
  "loan_status": "active",
  "next_due_date": "2026-03-26",
  "total_paid": 42500,
  "remaining_days": 6
}
```

### GET /api/payments
List all payments with filters.

**Query Params:**
| Param | Type | Description |
|-------|------|-------------|
| `loan_id` | string | Filter by loan |
| `borrower_id` | string | Filter by borrower |
| `from_date` | string | Start date |
| `to_date` | string | End date |
| `payment_method` | string | Filter by method |
| `payment_type` | string | Filter by type |
| `page` | number | Page number |
| `limit` | number | Items per page |

### GET /api/loans/:id/payments
Get all payments for a specific loan.

### GET /api/loans/:id/schedule
Get the payment schedule for a loan.

### GET /api/payments/today
Get today's collection summary.

**Response:**
```json
{
  "total_target": 25000,
  "total_collected": 18000,
  "pending_count": 7,
  "collected_count": 18,
  "payments": [...]
}
```

---

## Output After Payment Recording

The system returns:
- `updated_balance` — new remaining balance
- `loan_status` — active / completed / overdue
- `next_due_date` — when next payment is due
- `total_paid` — cumulative amount paid
- `remaining_days` — days until loan end
- `overdue_amount` — if any overdue exists

---

## Loan Timeline View

Every payment creates a timeline entry. The loan timeline shows:

```
● Loan Created (₹50,000)                 01 Feb 2026
● Payment ₹500 — Daily (Cash)            02 Feb 2026
● Payment ₹500 — Daily (Cash)            03 Feb 2026
✕ Missed Collection                       04 Feb 2026
● Payment ₹1,000 — Partial (UPI)         05 Feb 2026
● Payment ₹500 — Daily (Cash)            06 Feb 2026
...
○ Remaining: ₹38,000                     —
```

This is displayed in the Loan Details page under the "Collection Tracker" tab.

---

## Field Collection Mode

For finance owners who collect in the field:

| Field | Description |
|-------|-------------|
| `collector_name` | Who collected the payment |
| `collection_area` | Which area/locality |
| `collection_location` | GPS or manual location (future) |

This data helps track:
- Which field agent collected how much
- Which areas have most collections
- Route optimization (future)

---

## Auto-Fill Logic

When admin selects a payment type, the amount auto-fills:

| Payment Type | Auto-Fill Amount |
|-------------|-----------------|
| EMI / Installment | `loan.dueAmount` (daily/weekly/monthly amount) |
| Interest Only | `loan.monthlyAmount` or `loan.dueAmount` |
| Partial Payment | Empty (admin enters custom) |
| Full Settlement | `loan.balance` (entire remaining) |
| Penalty Payment | Empty (admin enters custom) |

---

## Business Rules

1. Payment amount cannot exceed remaining balance
2. Full settlement auto-closes the loan
3. Missed payments are auto-detected by schedule comparison
4. Overdue status is set when `today > next_due_date && !paid`
5. Payment date defaults to today but can be backdated
6. Each payment stores balance snapshot (before/after) for audit
7. Schedule entries update from `pending` → `paid` when payment matches due date
8. Multiple payments on same day are allowed (e.g., partial + penalty)
