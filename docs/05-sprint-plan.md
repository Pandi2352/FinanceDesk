# FinanceDesk — Sprint-Wise Development Plan

Total Duration: **8 Sprints (8 weeks)**
Sprint Length: **1 week each**

---

## Sprint 1 — Project Setup & Foundation

**Goal:** Set up both frontend and backend projects with base configuration.

### Backend Tasks
- [ ] Initialize NestJS project with TypeScript
- [ ] Configure MongoDB connection with Mongoose
- [ ] Set up environment configuration (`@nestjs/config`)
- [ ] Create base folder structure (all modules, common folder)
- [ ] Set up global exception filter and response interceptor
- [ ] Set up validation pipe with `class-validator`
- [ ] Configure CORS
- [ ] Install and configure Helmet for security headers

### Frontend Tasks
- [ ] Initialize React project with Vite + TypeScript
- [ ] Configure Tailwind CSS
- [ ] Set up folder structure (pages, components, api, hooks, types, store)
- [ ] Configure React Router with route definitions
- [ ] Set up Axios instance with base URL and interceptors
- [ ] Create base layout (Sidebar + Header + Content area)
- [ ] Set up ESLint + Prettier for both projects

### Deliverables
- Both projects run locally
- Base layout visible in browser
- MongoDB connected
- API responds on `/api/health`

---

## Sprint 2 — Authentication + Borrower Module

**Goal:** Admin can log in and manage borrowers.

### Backend Tasks
- [ ] Create Admin schema + seed script for default admin
- [ ] Implement auth module: login endpoint, JWT generation
- [ ] Implement JWT strategy and auth guard
- [ ] Create Borrower schema
- [ ] Implement borrower CRUD: create, list, get by ID, update, soft delete
- [ ] Add pagination to borrower list
- [ ] Add search by name/phone

### Frontend Tasks
- [ ] Build Login page with form validation
- [ ] Implement auth flow: store JWT, redirect on login/logout
- [ ] Add auth guard (protected routes)
- [ ] Build Borrower List page with search and pagination
- [ ] Build Add Borrower form (modal or page)
- [ ] Build Borrower Profile page (details + placeholder for loans)
- [ ] Build Edit Borrower form

### Deliverables
- Admin can log in and see dashboard shell
- Admin can add, view, search, edit borrowers
- JWT authentication works end-to-end

---

## Sprint 3 — Document Upload Module

**Goal:** Admin can upload and manage borrower ID proofs.

### Backend Tasks
- [ ] Configure Multer for file uploads
- [ ] Create BorrowerDocument schema
- [ ] Implement upload endpoint (POST /borrowers/:id/documents)
- [ ] Implement list documents endpoint
- [ ] Implement download endpoint
- [ ] Implement delete endpoint
- [ ] Add file type validation (images, PDFs only)
- [ ] Add file size limit (5MB)
- [ ] Create uploads directory structure (`uploads/borrower/{id}/`)

### Frontend Tasks
- [ ] Build document upload component (drag & drop or file picker)
- [ ] Add document section to Borrower Profile page
- [ ] Show document list with type, preview thumbnail, download button
- [ ] Add delete document confirmation modal
- [ ] Show document type labels (Aadhaar, PAN, etc.)

### Deliverables
- Admin can upload Aadhaar, PAN, agreement, photo for each borrower
- Documents visible on borrower profile
- Download and delete working

---

## Sprint 4 — Loan Module (Core)

**Goal:** Admin can create loans with all interest types.

### Backend Tasks
- [ ] Create Loan schema
- [ ] Implement LoanCalculatorService with all 6 interest types:
  - Monthly Flat
  - Daily Interest
  - Weekly Collection
  - Advance Interest
  - Bullet Loan
  - Custom Loan
- [ ] Implement create loan endpoint (calls calculator, saves loan)
- [ ] Implement list loans endpoint (with filters: status, borrower)
- [ ] Implement get loan by ID endpoint
- [ ] Implement loan update (notes, dates)
- [ ] Implement loan close endpoint
- [ ] Add pagination to loan list

### Frontend Tasks
- [ ] Build Create Loan page/form
  - Borrower selector (dropdown/search)
  - Interest type selector
  - Dynamic fields based on interest type
  - Live calculation preview
- [ ] Build Loan List page with status filters and search
- [ ] Build Loan Details page (loan info + placeholder for payments)
- [ ] Add loan list to Borrower Profile page

### Deliverables
- Admin can create loans with any interest type
- System auto-calculates interest, total payable, end date
- Loan list with filtering works

---

## Sprint 5 — Interest Engine Enhancement + Loan Simulation

**Goal:** Payment schedule generation and profit simulation tool.

### Backend Tasks
- [ ] Implement payment schedule generation for each loan type
- [ ] Implement loan simulation endpoint (calculate without saving)
- [ ] Implement rate comparison endpoint (compare multiple rates)
- [ ] Add overdue detection logic (cron job or on-demand check)
- [ ] Update loan status to 'overdue' when `today > end_date AND balance > 0`

### Frontend Tasks
- [ ] Build Loan Simulation page
  - Input: amount, type, rate, duration
  - Output: interest, total payable, schedule
- [ ] Build Rate Comparison component (table showing profit at different rates)
- [ ] Add payment schedule view to Loan Details page
- [ ] Add overdue badge/indicator to loan list and details

### Deliverables
- Admin can simulate loans before creating them
- Admin can compare profit at different rates
- Payment schedule visible for each loan
- Overdue loans automatically detected and marked

---

## Sprint 6 — Payment Module

**Goal:** Admin can record and track all payments.

### Backend Tasks
- [ ] Create Payment schema
- [ ] Implement create payment endpoint
  - Validate amount against remaining balance
  - Update loan's `total_paid` and `remaining_balance`
  - Auto-close loan if fully paid
- [ ] Implement list payments for a loan
- [ ] Implement list all payments (with date range, borrower, method filters)
- [ ] Record balance snapshot (before/after) on each payment

### Frontend Tasks
- [ ] Build Add Payment form (on Loan Details page)
  - Amount input with remaining balance display
  - Payment type selector (interest only, partial, full, closing)
  - Payment method selector (cash, UPI, bank transfer)
- [ ] Build Payment History component on Loan Details page
- [ ] Build Loan Timeline component (visual timeline of events)
- [ ] Build global Payment History page (all payments, filterable)
- [ ] Auto-refresh loan status after payment

### Deliverables
- Admin can record payments against loans
- Balance auto-updates after each payment
- Loan auto-closes on full payment
- Full payment history visible per loan and globally

---

## Sprint 7 — Dashboard + Expense Module

**Goal:** Admin gets a real-time overview and can track expenses.

### Backend Tasks
- [ ] Implement dashboard summary endpoint (aggregation queries)
  - Total loan given, collected, profit, active, overdue counts
  - Today's collection and disbursement
- [ ] Implement recent loans endpoint
- [ ] Implement overdue loans list endpoint
- [ ] Implement collection chart data endpoint (weekly/monthly)
- [ ] Create Expense schema
- [ ] Implement expense CRUD: create, list, update, delete
- [ ] Add expense filters (category, date range)

### Frontend Tasks
- [ ] Build Dashboard page
  - Summary cards (total loans, collected, profit, active, overdue)
  - Collection chart (bar/line chart using Recharts)
  - Recent loans table
  - Overdue loans alert section
- [ ] Build Expense List page with filters
- [ ] Build Add/Edit Expense form
- [ ] Include expenses in profit calculation on dashboard

### Deliverables
- Full dashboard with real-time data
- Charts showing collection trends
- Overdue loans highlighted
- Expense tracking working

---

## Sprint 8 — Reports + Testing + Polish

**Goal:** Generate reports, fix bugs, polish UI.

### Backend Tasks
- [ ] Implement daily report endpoint
- [ ] Implement monthly profit report endpoint
- [ ] Implement pending loans report endpoint
- [ ] Implement borrower loan history report endpoint
- [ ] Add data validation and edge case handling
- [ ] Write unit tests for LoanCalculatorService
- [ ] Write integration tests for critical APIs (loan creation, payment)

### Frontend Tasks
- [ ] Build Reports page
  - Daily report view
  - Monthly report view
  - Pending loans report
  - Borrower history report
- [ ] Add print/export functionality for reports
- [ ] UI polish — loading states, empty states, error states
- [ ] Mobile responsiveness improvements
- [ ] Final bug fixes from testing

### Deliverables
- All reports functional
- Tests passing
- UI polished and consistent
- Application ready for use

---

## Sprint Summary

| Sprint | Focus | Key Outcome |
|--------|-------|-------------|
| 1 | Project Setup | Both apps running, base layout, DB connected |
| 2 | Auth + Borrowers | Login working, borrower CRUD complete |
| 3 | Documents | ID proof upload/view/download working |
| 4 | Loans (Core) | Loan creation with all interest types |
| 5 | Interest Engine | Simulation, schedules, overdue detection |
| 6 | Payments | Payment recording, balance tracking, auto-close |
| 7 | Dashboard + Expenses | Real-time overview, expense tracking |
| 8 | Reports + Polish | Reports, testing, production-ready |

---

## Dependencies Between Sprints

```
Sprint 1 (Setup)
    ↓
Sprint 2 (Auth + Borrower)
    ↓
Sprint 3 (Documents) ←── depends on Borrower
    ↓
Sprint 4 (Loans) ←── depends on Borrower
    ↓
Sprint 5 (Interest Engine) ←── depends on Loans
    ↓
Sprint 6 (Payments) ←── depends on Loans
    ↓
Sprint 7 (Dashboard) ←── depends on Loans + Payments
    ↓
Sprint 8 (Reports) ←── depends on all modules
```

Note: Sprints 3 and 4 can run in parallel if resources allow.
