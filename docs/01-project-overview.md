# FinanceDesk — Project Overview

## What is FinanceDesk?

FinanceDesk is a digital loan management system built for **private finance owners** who lend money to individuals. It replaces the traditional manual ledger book with a secure, modern web application.

## Problem Statement

Private finance owners currently manage their lending business using:
- Physical ledger books
- Manual interest calculations
- No systematic tracking of overdue loans
- No centralized borrower records
- No profit/loss visibility

This leads to calculation errors, lost records, missed payments, and poor financial oversight.

## Solution

FinanceDesk provides a complete digital system to:

1. **Register borrowers** with identity proof storage
2. **Create loans** with flexible interest models (monthly, daily, weekly, advance, bullet, custom)
3. **Track repayments** — partial, full, or interest-only
4. **Auto-calculate** interest, balances, and overdue status
5. **Monitor profit** through a real-time dashboard
6. **Generate reports** — daily collections, monthly profit, pending loans

## Target User

- Private finance owners (single admin initially)
- Operates lending business with 50–500+ active borrowers
- Needs quick access to loan status, payment history, and profit numbers

## Core Workflow

```
Borrower Registration
        ↓
Document Upload (Aadhaar, PAN, Agreement, Photo)
        ↓
Loan Creation (amount, interest type, rate, duration)
        ↓
Interest Calculation (auto-computed by system)
        ↓
Money Disbursement (record amount given, advance deduction if any)
        ↓
Payment Collection (partial / full / interest-only)
        ↓
Loan Tracking (balance, history, overdue detection)
        ↓
Loan Closure (after full payment)
```

## Core Modules

| # | Module | Purpose |
|---|--------|---------|
| 1 | Authentication | Admin login, JWT, session management |
| 2 | Borrower Management | Add/edit/view borrowers and their loan history |
| 3 | Document Management | Upload/view/download borrower ID proofs |
| 4 | Loan Management | Create loans, track status, timeline |
| 5 | Interest Calculation Engine | Support 6 interest models |
| 6 | Payment Management | Record payments, auto-balance calculation |
| 7 | Dashboard | Real-time overview — loans, collections, profit |
| 8 | Expense Management | Track business expenses |
| 9 | Reports | Daily, monthly, loan history, pending reports |

## Key Metrics (Dashboard)

- Total Loan Given
- Total Collected
- Total Profit
- Active Loans Count
- Overdue Loans Count

## Business Rules

- **Overdue detection**: `today > end_date AND balance > 0`
- **Remaining balance**: `total_payable - total_paid`
- **Advance interest**: `disbursed_amount = loan_amount - advance_interest`
- **Profit**: `total_collected - total_loan_given`

## Non-Functional Requirements

- Secure authentication (JWT + password hashing)
- Protected API endpoints
- File access control for documents
- Database indexing for performance
- Responsive UI for desktop use

## Future Vision

- Mobile app (React Native)
- WhatsApp payment reminders
- Auto payment reminders (SMS/email)
- Multi-branch support
- Multi-admin roles
