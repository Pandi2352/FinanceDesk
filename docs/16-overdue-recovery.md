# FinanceDesk — Overdue & Recovery Management Module

## Overview

This module helps Tamil Nadu finance owners identify overdue loans, prioritize recovery, track follow-up actions, and manage the full recovery lifecycle from first missed payment to resolution.

---

## Core Features

1. **Automatic overdue detection** — system marks loans overdue when payment is missed past due date
2. **Overdue dashboard** — single view of all overdue loans sorted by priority
3. **Recovery priority system** — Critical (30+ days), High (14-29 days), Medium (<14 days)
4. **Borrower follow-up tracker** — log every call, visit, promise with timestamps
5. **Recovery status management** — Pending → In Progress → Recovered / Legal Notice
6. **Overdue amount calculation** — missed installments × installment amount

---

## Overdue Detection Logic

### Days Overdue
```
days_overdue = today - due_date
```

### Overdue Amount
```
overdue_amount = missed_installments × installment_amount
```

### Auto Status Update
```
if (today > next_due_date && payment_not_made) {
  loan_status = 'overdue'
}
```

### Priority Classification
| Priority | Days Overdue | Color | Action Level |
|----------|-------------|-------|-------------|
| Medium | 1 — 13 days | Blue | Phone call reminders |
| High | 14 — 29 days | Amber | Personal visits, reference contact |
| Critical | 30+ days | Red | Legal notice consideration |

---

## Recovery Statuses

| Status | Code | Description |
|--------|------|-------------|
| Pending Recovery | `pending_recovery` | Overdue detected, no action taken yet |
| In Progress | `in_progress` | Follow-up actions started |
| Recovered | `recovered` | Payment received, loan back on track |
| Legal Notice | `legal_notice` | Formal notice issued to borrower |

---

## Database Schema

### overdue_loans

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,
  borrower_id: ObjectId,

  overdue_amount: number,
  days_overdue: number,
  missed_payments: number,
  last_payment_date: Date,
  last_payment_amount: number,

  recovery_status: 'pending_recovery' | 'in_progress' | 'recovered' | 'legal_notice',
  priority: 'medium' | 'high' | 'critical',

  assigned_to: ObjectId,      // field agent assigned
  created_at: Date,
  updated_at: Date,
}
```

**Indexes:** `loan_id`, `borrower_id`, `recovery_status`, `days_overdue`

### recovery_followups

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,
  borrower_id: ObjectId,

  followup_type: 'called' | 'visited' | 'promised' | 'no_response' | 'partial_paid' | 'legal_warning',
  notes: string,
  followup_date: Date,

  added_by: ObjectId,
  created_at: Date,
}
```

**Indexes:** `borrower_id`, `loan_id`, `followup_date`

---

## Follow-up Types

| Type | Code | Description |
|------|------|-------------|
| Called Borrower | `called` | Phone call made to borrower |
| Visited in Person | `visited` | Physical visit to borrower's location |
| Promised to Pay | `promised` | Borrower committed to a payment date |
| No Response | `no_response` | Could not reach borrower |
| Partial Payment Made | `partial_paid` | Borrower made some payment |
| Legal Warning Given | `legal_warning` | Formal warning or legal notice issued |

---

## API Endpoints

### GET /api/recovery/overdue
Get all overdue loans with priority sorting.

**Query Params:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter by recovery status |
| `sort` | string | `days` or `amount` |
| `priority` | string | `medium`, `high`, `critical` |
| `page` | number | Page number |

**Response:**
```json
{
  "data": [...],
  "stats": {
    "total_overdue_amount": 81250,
    "total_overdue_loans": 6,
    "total_borrowers": 6,
    "avg_days_overdue": 15,
    "critical_count": 1,
    "legal_count": 1
  }
}
```

### GET /api/recovery/borrower/:id
Get recovery details for a specific borrower.

### POST /api/recovery/followup
Record a follow-up action.

**Request:**
```json
{
  "borrower_id": "64a...",
  "loan_id": "64c...",
  "followup_type": "called",
  "notes": "Called borrower. Said he will pay by end of week."
}
```

### PUT /api/recovery/:id/status
Update recovery status.

**Request:**
```json
{
  "status": "in_progress"
}
```

### GET /api/recovery/borrower/:id/followups
Get all follow-up history for a borrower.

---

## UI Screens

### 1. Overdue Dashboard (`/recovery`)

**Stats:** Total Overdue Amount, Avg Days Overdue, Critical Count (30+), Legal Notice Count

**Recovery Priority Bar:** Visual proportional bar showing all overdue loans colored by priority (Critical=Red, High=Amber, Medium=Blue)

**Filters:** Search (name/phone/loan ID), Recovery Status dropdown, Sort (Most Overdue / Highest Amount)

**Overdue Cards:** Each card shows:
- Days overdue (large number with priority color)
- Borrower name (linked), phone (clickable), area, loan ID link
- Recovery status badge + Priority badge
- Missed payments count, last payment date & amount
- Overdue amount (large red), total balance, installment amount
- "Follow Up" button → links to borrower follow-up page

### 2. Borrower Follow-up (`/recovery/:borrowerId`)

**Borrower Header:** Photo, name, risk badge, overdue badge, phone (clickable), alt phone, area, occupation, reference person with phone

**Overdue Stats:** 4 cards — Overdue Amount, Total Balance, Days Overdue, Missed Payments

**Overdue Loans List:** Loan cards with ID, type, overdue days, amount, balance, collection type, last paid date

**Add Follow-up Form:** (expandable)
- 6 follow-up type cards (Called, Visited, Promised, No Response, Partial Paid, Legal Warning)
- Notes textarea (mandatory)
- Save button

**Follow-up Timeline:** Chronological log with:
- Color-coded icons per type
- Timeline line connecting entries
- Type label, notes text, date, added by

---

## Business Rules

1. Overdue detection runs automatically when viewing loan/collection pages
2. First missed payment → status becomes `pending_recovery`
3. After first follow-up → status moves to `in_progress`
4. After full payment → status becomes `recovered`
5. Admin can escalate to `legal_notice` at any time
6. All follow-ups are permanent records (cannot be deleted)
7. Reference person's phone is shown for contact when borrower is unreachable
8. Recovery priority recalculates daily based on `days_overdue`
9. Recovered loans move out of overdue dashboard

---

## Tamil Nadu Context

- Finance owners typically do **3 attempts** before visiting in person
- Reference person is contacted when borrower is unreachable for 7+ days
- Legal notice is rare but used as a threat to recover larger amounts
- Most TN borrowers respond after **personal visit** — visiting is the most effective recovery method
- Festival periods (Pongal, Diwali) often see higher overdue rates — system should account for this
