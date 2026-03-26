# FinanceDesk — UI Pages & Layout Guide

## Application Layout

```
┌──────────────────────────────────────────────────────────┐
│  Header                                    [Admin ▼]     │
├──────────┬───────────────────────────────────────────────┤
│          │                                               │
│ Sidebar  │              Main Content                     │
│          │                                               │
│ Dashboard│                                               │
│ Borrowers│                                               │
│ Loans    │                                               │
│ Payments │                                               │
│ Expenses │                                               │
│ Reports  │                                               │
│          │                                               │
│          │                                               │
│ [Logout] │                                               │
├──────────┴───────────────────────────────────────────────┤
│  Footer (optional)                                       │
└──────────────────────────────────────────────────────────┘
```

---

## Page List

| # | Page | Route | Description |
|---|------|-------|-------------|
| 1 | Login | `/login` | Admin authentication |
| 2 | Dashboard | `/` | Main overview with cards and charts |
| 3 | Borrower List | `/borrowers` | All borrowers with search |
| 4 | Borrower Profile | `/borrowers/:id` | Borrower details, docs, loans |
| 5 | Add Borrower | `/borrowers/new` | Create borrower form |
| 6 | Edit Borrower | `/borrowers/:id/edit` | Edit borrower form |
| 7 | Loan List | `/loans` | All loans with filters |
| 8 | Create Loan | `/loans/new` | Create loan form |
| 9 | Loan Details | `/loans/:id` | Loan info, payments, timeline |
| 10 | Loan Simulation | `/loans/simulate` | Test loan calculations |
| 11 | Payment History | `/payments` | All payments with filters |
| 12 | Expense List | `/expenses` | All expenses |
| 13 | Add Expense | `/expenses/new` | Create expense form |
| 14 | Reports | `/reports` | Daily, monthly, pending reports |

---

## Page 1 — Login

```
┌─────────────────────────────────┐
│                                 │
│         FinanceDesk             │
│                                 │
│   ┌─────────────────────────┐   │
│   │ Email                   │   │
│   ├─────────────────────────┤   │
│   │ Password                │   │
│   ├─────────────────────────┤   │
│   │      [ Login ]          │   │
│   └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
```

- Centered card layout
- Form validation (email format, password required)
- Error message below form on failure

---

## Page 2 — Dashboard

```
┌──────────────────────────────────────────────────────────┐
│                        Dashboard                          │
├──────────┬──────────┬──────────┬──────────┬──────────────┤
│ Total    │ Total    │ Profit   │ Active   │ Overdue      │
│ Loans    │ Collected│          │ Loans    │ Loans        │
│ ₹45L     │ ₹28.2L  │ ₹6.4L   │ 45       │ 8 ⚠         │
├──────────┴──────────┴──────────┴──────────┴──────────────┤
│                                                           │
│  Collection Trend (Bar/Line Chart)                        │
│  ┌───────────────────────────────────────────────┐        │
│  │  ▇  ▇        ▇                                │        │
│  │  ▇  ▇  ▇     ▇  ▇                            │        │
│  │  ▇  ▇  ▇  ▇  ▇  ▇  ▇                        │        │
│  │  Mon Tue Wed Thu Fri Sat Sun                  │        │
│  └───────────────────────────────────────────────┘        │
│                                                           │
├───────────────────────────┬───────────────────────────────┤
│ Recent Loans              │ Overdue Loans                 │
│ ┌─────────────────────┐   │ ┌─────────────────────────┐   │
│ │ Rajesh - ₹1L  Active│   │ │ Suresh - ₹50K  15 days │   │
│ │ Amit   - ₹2L  Active│   │ │ Vijay  - ₹30K  7 days  │   │
│ │ Priya  - ₹50K Active│   │ │ Kumar  - ₹1L   30 days │   │
│ └─────────────────────┘   │ └─────────────────────────┘   │
└───────────────────────────┴───────────────────────────────┘
```

- Top: 5 summary cards
- Middle: Collection chart (toggle: week/month/year)
- Bottom: Two columns — recent loans + overdue loans

---

## Page 3 — Borrower List

```
┌──────────────────────────────────────────────────────────┐
│  Borrowers                          [ + Add Borrower ]   │
├──────────────────────────────────────────────────────────┤
│  🔍 Search by name or phone...    Status: [All ▼]        │
├──────────────────────────────────────────────────────────┤
│  Name          │ Phone       │ Active Loans │ Actions    │
│  ─────────────────────────────────────────────────────── │
│  Rajesh Kumar  │ 98765 43210│ 2            │ View Edit  │
│  Amit Sharma   │ 98765 43211│ 1            │ View Edit  │
│  Priya Devi    │ 98765 43212│ 0            │ View Edit  │
│  ...           │            │              │            │
├──────────────────────────────────────────────────────────┤
│  ← 1 2 3 ... 8 →                                        │
└──────────────────────────────────────────────────────────┘
```

- Search bar with real-time filtering
- Status filter dropdown
- Pagination at bottom

---

## Page 4 — Borrower Profile

```
┌──────────────────────────────────────────────────────────┐
│  ← Back to Borrowers          [ Edit ] [ Delete ]        │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Rajesh Kumar                                             │
│  📞 98765 43210                                           │
│  📍 123 Main St, Chennai                                  │
│  Reference: Suresh (98765 43211)                          │
│                                                           │
├──────────────────────────────────────────────────────────┤
│  [Documents]  [Loans]  [Payment History]    ← Tabs       │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Tab: Documents                                           │
│  ┌──────────┬──────────┬──────────┬──────────┐           │
│  │ Aadhaar  │ PAN      │ Agreement│ Photo    │           │
│  │ [thumb]  │ [thumb]  │ [thumb]  │ [thumb]  │           │
│  │ Download │ Download │ Download │ Download │           │
│  └──────────┴──────────┴──────────┴──────────┘           │
│  [ + Upload Document ]                                    │
│                                                           │
│  Tab: Loans                                               │
│  ┌──────────────────────────────────────────────┐        │
│  │ Loan #1  ₹1,00,000  Active   Balance: ₹70K  │        │
│  │ Loan #2  ₹50,000    Closed   Balance: ₹0    │        │
│  └──────────────────────────────────────────────┘        │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

- Borrower info at top
- Tabbed sections: Documents, Loans, Payment History

---

## Page 5 — Create Loan

```
┌──────────────────────────────────────────────────────────┐
│  Create New Loan                                          │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Borrower:    [ Search borrower...          ▼ ]          │
│                                                           │
│  Loan Amount: [ ₹ 1,00,000                   ]          │
│                                                           │
│  Interest Type: [● Monthly Flat]                         │
│                  [○ Daily]                                │
│                  [○ Weekly Collection]                    │
│                  [○ Advance]                              │
│                  [○ Bullet]                               │
│                  [○ Custom]                               │
│                                                           │
│  Interest Rate: [ 5 ] %                                  │
│  Duration:      [ 6 ] months                             │
│  Start Date:    [ 2026-03-24 ]                           │
│                                                           │
│  ┌─────────── Calculation Preview ───────────┐           │
│  │ Monthly Interest:  ₹5,000                 │           │
│  │ Total Interest:    ₹30,000                │           │
│  │ Total Payable:     ₹1,30,000              │           │
│  │ End Date:          2026-09-24             │           │
│  │ Disbursed Amount:  ₹1,00,000              │           │
│  └───────────────────────────────────────────┘           │
│                                                           │
│  Notes: [ Optional notes...                   ]          │
│                                                           │
│                    [ Create Loan ]                        │
└──────────────────────────────────────────────────────────┘
```

- Dynamic form fields change based on interest type
- Live calculation preview updates as user types
- Validation before submission

---

## Page 6 — Loan Details

```
┌──────────────────────────────────────────────────────────┐
│  ← Back to Loans                     Status: [Active]    │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Loan #64c...                                             │
│  Borrower: Rajesh Kumar                                   │
│                                                           │
│  ┌──────────┬──────────┬──────────┬──────────┐           │
│  │ Amount   │ Interest │ Payable  │ Balance  │           │
│  │ ₹1,00,000│ ₹30,000  │ ₹1,30,000│ ₹70,000  │           │
│  └──────────┴──────────┴──────────┴──────────┘           │
│                                                           │
│  Type: Monthly Flat  Rate: 5%  Duration: 6 months        │
│  Start: 2026-03-24   End: 2026-09-24                     │
│                                                           │
├──────────────────────────────────────────────────────────┤
│  [ + Add Payment ]                                        │
│                                                           │
│  Payment History                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Date       │ Amount  │ Type     │ Method │ Balance │  │
│  │ 2026-04-24 │ ₹5,000  │ Interest │ Cash   │ ₹1,25K │  │
│  │ 2026-05-24 │ ₹5,000  │ Interest │ UPI    │ ₹1,20K │  │
│  │ 2026-06-24 │ ₹55,000 │ Partial  │ Cash   │ ₹65K   │  │
│  └────────────────────────────────────────────────────┘  │
│                                                           │
├──────────────────────────────────────────────────────────┤
│  Loan Timeline                                            │
│  ●── Loan Created (₹1,00,000)          2026-03-24        │
│  ●── Payment ₹5,000                    2026-04-24        │
│  ●── Payment ₹5,000                    2026-05-24        │
│  ●── Payment ₹55,000                   2026-06-24        │
│  ○── Remaining: ₹65,000                                  │
└──────────────────────────────────────────────────────────┘
```

- Loan summary cards at top
- Payment history table
- Visual timeline at bottom

---

## Page 7 — Loan Simulation

```
┌──────────────────────────────────────────────────────────┐
│  Loan Simulation Tool                                     │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Loan Amount:   [ ₹ 1,00,000         ]                  │
│  Interest Type: [ Monthly Flat ▼      ]                  │
│  Duration:      [ 6 ] months                             │
│                                                           │
│  Compare Rates: [ 3 ] [ 4 ] [ 5 ] [ 6 ] %  [+ Add]     │
│                                                           │
│  [ Calculate ]                                            │
│                                                           │
│  ┌──────── Rate Comparison ────────┐                     │
│  │ Rate │ Interest │ Total Payable │                     │
│  │  3%  │ ₹18,000  │ ₹1,18,000    │                     │
│  │  4%  │ ₹24,000  │ ₹1,24,000    │                     │
│  │  5%  │ ₹30,000  │ ₹1,30,000    │                     │
│  │  6%  │ ₹36,000  │ ₹1,36,000    │                     │
│  └─────────────────────────────────┘                     │
│                                                           │
│  ┌──────── Payment Schedule (5%) ──┐                     │
│  │ Month 1  →  ₹5,000 (interest)  │                     │
│  │ Month 2  →  ₹5,000 (interest)  │                     │
│  │ Month 3  →  ₹5,000 (interest)  │                     │
│  │ Month 4  →  ₹5,000 (interest)  │                     │
│  │ Month 5  →  ₹5,000 (interest)  │                     │
│  │ Month 6  →  ₹5,000 (interest)  │                     │
│  │ Final    →  ₹1,00,000          │                     │
│  └─────────────────────────────────┘                     │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

---

## Page 8 — Reports

```
┌──────────────────────────────────────────────────────────┐
│  Reports                                                  │
├──────────────────────────────────────────────────────────┤
│  [Daily] [Monthly] [Pending Loans] [Borrower History]    │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Tab: Daily Report                                        │
│  Date: [ 2026-03-24 ]   [ Generate ]                    │
│                                                           │
│  ┌──────────┬──────────┬──────────┐                      │
│  │Collected │Loans Given│ Expenses │                      │
│  │ ₹1,20,000│ ₹3,00,000│ ₹5,000  │                      │
│  └──────────┴──────────┴──────────┘                      │
│                                                           │
│  Today's Payments                                         │
│  ┌────────────────────────────────────────┐              │
│  │ Rajesh  │ ₹5,000  │ Cash  │ Loan #1  │              │
│  │ Amit    │ ₹15,000 │ UPI   │ Loan #5  │              │
│  └────────────────────────────────────────┘              │
│                                                           │
│  Today's New Loans                                        │
│  ┌────────────────────────────────────────┐              │
│  │ Priya   │ ₹3,00,000│ Monthly Flat     │              │
│  └────────────────────────────────────────┘              │
│                                           [ Print 🖨 ]   │
└──────────────────────────────────────────────────────────┘
```

---

## Shared UI Components

| Component | Used In |
|-----------|---------|
| `Button` | All pages |
| `Input` | All forms |
| `Modal` | Confirmations, quick forms |
| `Card` | Dashboard, summaries |
| `Table` | Lists, reports |
| `Badge` | Status indicators (Active, Closed, Overdue) |
| `Tabs` | Borrower profile, Reports |
| `Pagination` | All list pages |
| `SearchInput` | Borrower list, Loan list |
| `DatePicker` | Loan creation, reports |
| `FileUpload` | Document upload |
| `Toast` | Success/error notifications |
| `Sidebar` | Main navigation |
| `Header` | Top bar with admin menu |
| `EmptyState` | When lists have no data |
| `LoadingSpinner` | API loading states |
| `ConfirmDialog` | Delete confirmations |

---

## Color Scheme (Suggested)

| Element | Color |
|---------|-------|
| Primary | Blue (#3B82F6) |
| Success / Active | Green (#22C55E) |
| Warning / Overdue | Amber (#F59E0B) |
| Danger / Error | Red (#EF4444) |
| Closed | Gray (#6B7280) |
| Background | White / Gray-50 |
| Sidebar | Dark (Gray-900) or White |
| Text | Gray-900 (primary), Gray-500 (secondary) |
