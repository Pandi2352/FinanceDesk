# FinanceDesk — Loan Timeline Visualizer

## Overview

The Loan Timeline shows the complete lifecycle of a loan from creation to closure. Every significant event — payments, missed collections, recovery actions, restructures, pauses — is plotted on a visual chronological timeline, giving finance owners a clear picture of how a loan progressed.

---

## Event Types

| Event | Code | Icon Color | Description |
|-------|------|-----------|-------------|
| Loan Created | `loan_created` | Primary Blue | Loan entry created in system |
| Amount Disbursed | `disbursed` | Blue | Cash/UPI given to borrower |
| Payment Received | `payment` | Green | Regular installment collected |
| Payment Missed | `missed` | Red | No collection on due date |
| Overdue Detected | `overdue_detected` | Red | System flagged consecutive misses |
| Recovery Call | `recovery_call` | Amber | Phone call to borrower |
| Recovery Visit | `recovery_visit` | Purple | In-person visit |
| Loan Restructured | `restructured` | Blue | Terms modified (extend/reduce/rate change) |
| Loan Paused | `paused` | Amber | Collection temporarily frozen |
| Loan Resumed | `resumed` | Primary | Collection restarted after pause |
| Partial Payment | `partial_payment` | Purple | Extra/non-scheduled payment |
| Full Settlement | `full_settlement` | Green | Remaining balance cleared |
| Loan Closed | `loan_closed` | Green | Loan marked as completed |

---

## UI Layout

### Header
- Back link to Loan Details
- Loan ID, type badge, status badge
- Borrower name linked to profile

### Loan Summary Card
- Amount, Payable, Paid, Balance (4 columns)
- Progress bar with start date → percentage → end date

### Event Filter Stats (4 clickable cards)
- **Payments** count (green) — filters to payment events only
- **Missed** count (red) — filters to missed/overdue events
- **Recovery** count (amber) — filters to recovery/restructure events
- **All Events** count (blue) — shows everything
- Click a card to toggle filter, click again to show all

### Timeline View
- Grouped by **month** with month header + horizontal divider
- Vertical line connecting all events
- Each event shows:
  - **Color-coded dot** with icon (matches event type)
  - **Ring around dot** matching card background
  - **Title** in event color + amount (green for payments, red for missed)
  - **Description** text
  - **Meta info** (payment method, collection details, etc.)
  - **Date** on right side + balance after event
- Missed events have **red-tinted background** with dashed border
- Overdue events have **alert styling**

### Current Status Footer
- Pulsing dot with remaining balance and days left
- Current loan status badge

---

## Database Schema

### loan_timeline

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,

  event_type: string,        // from event types above
  title: string,
  description: string,
  amount: number,            // payment/disbursed amount
  balance_after: number,     // balance after this event
  meta: string,              // additional context

  triggered_by: 'system' | 'admin' | 'payment',
  created_by: ObjectId,
  event_date: Date,
  created_at: Date,
}
```

**Indexes:** `loan_id`, `event_date`, `event_type`

---

## API Endpoints

### GET /api/loans/:id/timeline
Get complete timeline for a loan.

**Query Params:**
| Param | Type | Description |
|-------|------|-------------|
| `type` | string | Filter by event type |
| `from_date` | string | Start date filter |
| `to_date` | string | End date filter |

**Response:**
```json
{
  "loan": { ... },
  "events": [
    {
      "id": "...",
      "date": "2026-02-01",
      "type": "loan_created",
      "title": "Loan Created",
      "description": "Daily Collection loan created",
      "amount": 50000,
      "balance": 80000,
      "meta": "Meter Interest · 60 days"
    },
    ...
  ],
  "stats": {
    "total_payments": 15,
    "total_missed": 3,
    "total_recovery_actions": 2,
    "total_restructures": 1
  }
}
```

---

## Timeline Entry Creation Rules

| When | Event Created |
|------|--------------|
| Loan created | `loan_created` |
| Money given to borrower | `disbursed` |
| Payment recorded | `payment` or `partial_payment` or `full_settlement` |
| Schedule entry not paid by due date | `missed` (auto) |
| 3+ consecutive misses | `overdue_detected` (auto) |
| Recovery follow-up logged | `recovery_call` or `recovery_visit` |
| Loan restructured | `restructured` |
| Loan paused | `paused` |
| Loan resumed after pause | `resumed` |
| Balance reaches 0 | `loan_closed` (auto) |

---

## Event Grouping

For loans with many daily payments, consecutive same-type events can be grouped:

```
Instead of:
  Day 1 — Payment ₹500
  Day 2 — Payment ₹500
  Day 3 — Payment ₹500
  Day 4 — Payment ₹500
  Day 5 — Payment ₹500

Show:
  Payments (Feb 1-5) — 5 daily installments — ₹2,500
```

This keeps the timeline readable for long-duration daily loans.

---

## Access Points

1. **Loan Details page** → "Timeline" button in header
2. **Route:** `/loans/:id/timeline`
3. Linked from: Loan Details, Borrower Profile (loan cards)

---

## Business Value

- Finance owners can see the **full story** of any loan at a glance
- Identifies **patterns** (which days borrower misses, when they recover)
- **Audit trail** — every action is logged permanently
- Useful for **dispute resolution** — "when did I give the money? when did they pay?"
- Impressive for **demo** — shows the system is production-grade
