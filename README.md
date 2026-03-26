<p align="center">
  <img src="https://img.shields.io/badge/FinanceDesk-v1.0-blueviolet?style=for-the-badge&logo=cashapp&logoColor=white" alt="FinanceDesk v1.0" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS 11" />
  <img src="https://img.shields.io/badge/MongoDB-9-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
</p>

<h1 align="center">FinanceDesk</h1>

<p align="center">
  <strong>A complete digital loan management system built for private finance owners.</strong><br/>
  Replace your manual ledger books with a powerful, modern web application.
</p>

<p align="center">
  <a href="#-screenshots">Screenshots</a> &bull;
  <a href="#-features">Features</a> &bull;
  <a href="#-tech-stack">Tech Stack</a> &bull;
  <a href="#-getting-started">Getting Started</a> &bull;
  <a href="#-api-reference">API Reference</a> &bull;
  <a href="#-documentation">Documentation</a>
</p>

---

## The Problem

Private finance owners in Tamil Nadu manage their lending business using **physical ledger books** and **manual calculations**. This leads to:

- Miscalculated interest and balances
- Lost or damaged records
- No visibility into profit/loss
- Missed overdue payments
- No borrower history tracking
- Hours wasted on manual bookkeeping

## The Solution

**FinanceDesk** digitizes the entire lending workflow — from borrower registration to loan closure — with automated interest calculations, real-time payment tracking, overdue detection, and profit analytics.

---

## Screenshots

### Dashboard
> Real-time overview of your entire lending business at a glance.

![Dashboard](screenshots/Dashboard.png)

---

### Borrowers List
> Manage all borrowers with search, risk levels, and active loan counts.

![Borrowers List](screenshots/borrowers-list.png)

---

### Add Borrower
> 5-step registration form with KYC documents, address, and reference details.

![Add Borrower](screenshots/add-borrower.png)

---

### Loans List
> Track all loans with status badges, interest types, and quick filters.

![Loans List](screenshots/loans-list.png)

---

### Create Loan
> 6-step loan creation with live interest calculation and disbursement preview.

![Create Loan](screenshots/create-loan.png)

---

### Payments
> Record and track every payment with method, type, and balance history.

![Payments](screenshots/payments.png)

---

### Expenses
> Track business expenses by category with monthly breakdowns.

![Expenses](screenshots/expenses.png)

---

### Intelligence Dashboard
> AI-powered insights — risk scoring, default prediction, profit analysis.

![Intelligence](screenshots/intelligence.png)

---

### Loan Calculator
> Simulate loans before creating them. Compare rates and view payment schedules.

![Loan Calculator](screenshots/loan-calculator.png)

---

## Features

### Core Modules

| Module | Description |
|--------|-------------|
| **Borrower Management** | 5-step registration (basic info, address, ID proof, documents, reference). KYC storage with Aadhaar, PAN, Voter ID, Driving License |
| **Loan Management** | 6-step creation supporting 6 Tamil Nadu loan types. Auto-calculated interest, duration, and disbursement |
| **Payment Tracking** | 3-step recording with live balance preview. Supports cash, UPI, bank transfer, cheque |
| **Collections** | Daily collection view — see who to collect from today, area-wise, with quick payment links |
| **Expenses** | Category-wise business expense tracking (rent, fuel, salary, travel, legal) |
| **Reports** | Daily collections report, monthly profit with weekly breakdown, pending loans, borrower history |
| **Dashboard** | Total loans, collections, profit, overdue count, weekly collection chart |
| **Intelligence** | Most active borrowers, high-risk loans, top profit loans, default probability, closing soon alerts |
| **Recovery** | Overdue detection, follow-up tracking, priority scoring (critical/high/medium), legal notice status |

### Supported Loan Types (Tamil Nadu Finance)

| Loan Type | Tamil Name | Description |
|-----------|-----------|-------------|
| Hand Loan | Kai Kadan | Simple personal loan |
| Daily Collection | Meter Vatti | Fixed daily collection amount |
| Weekly Collection | Vaara Vatti | Weekly installment collection |
| Monthly Interest | Kandu Vatti | Monthly interest on principal |
| Short-Term Loan | — | 30/60/90 day fixed loans |
| Bullet Loan | — | Interest monthly, principal at end |

### Interest Calculation Methods

| Method | Formula | Example |
|--------|---------|---------|
| **Meter Interest (Daily)** | `daily_amount = (loan / 10000) x rate_per_10k` | 1L loan, Rs.30/10K = Rs.300/day |
| **Monthly Interest** | `monthly = loan x (rate / 100)` | 1L at 5% = Rs.5,000/month |
| **Weekly Interest** | `weekly = loan x (rate / 100)` | 1L at 2% = Rs.2,000/week |
| **Flat Interest** | `total_interest = loan x (rate / 100)` | One-time calculation |
| **Advance Interest** | `disbursed = loan - advance_deduction` | 1L - 10K advance = 90K given |

### Advanced Features

| Feature | What It Does |
|---------|-------------|
| **Loan Restructuring** | Extend duration, reduce installment, change interest rate, pause loan |
| **Loan Timeline** | Visual lifecycle — creation, disbursement, every payment, closure |
| **Collection Tracker** | Calendar view with paid/missed/upcoming status per borrower |
| **Risk Scoring** | 0-100 score based on overdue days, missed payments, collection rate |
| **Default Prediction** | Signals: no recent payments, decreasing trend, low collection rate |
| **Loan Simulation** | Test calculations before creating. Compare profit at different rates |
| **Payment Schedule** | Auto-generated schedule for daily/weekly/monthly collection |
| **Global Search** | Search across borrowers, loans, and users from anywhere |

### System & Security

| Feature | Details |
|---------|---------|
| **Authentication** | JWT Bearer token, bcrypt password hashing |
| **User Management** | Create/manage admin users with status control |
| **Profile** | Photo upload, profile editing, password change with strength meter |
| **Protected Routes** | Frontend guards (ProtectedRoute, GuestRoute) |
| **Remember Me** | Persistent vs session-based token storage |
| **Error Pages** | Custom 404, 401, 500 pages |
| **Swagger Docs** | Auto-generated API documentation |

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.2 | UI framework |
| TypeScript | 5.9 | Type safety |
| Tailwind CSS | 4.2 | Styling |
| Vite | 8.0 | Build tool |
| React Router | 7.13 | Client-side routing |
| Axios | 1.13 | HTTP client |
| Recharts | 3.8 | Dashboard charts |
| Lucide React | 1.0 | Icon library |

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| NestJS | 11.0 | Backend framework |
| TypeScript | 5.x | Type safety |
| MongoDB | — | Database |
| Mongoose | 9.3 | ODM |
| Passport JWT | 4.0 | Authentication |
| Bcrypt | 6.0 | Password hashing |
| Class Validator | 0.14 | DTO validation |
| Multer | 2.1 | File uploads |
| Swagger | 11.2 | API documentation |

### Architecture

```
┌─────────────────────────────────────────────────────┐
│            React + TypeScript + Tailwind             │
│              (Vite Dev Server :5173)                 │
└────────────────────┬────────────────────────────────┘
                     │  Axios HTTP (REST API)
                     v
┌─────────────────────────────────────────────────────┐
│               NestJS Backend (:3001)                 │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐ │
│  │   Auth   │  │Borrowers │  │      Loans         │ │
│  │  Module  │  │  Module  │  │ + Timeline         │ │
│  │          │  │          │  │ + Restructure      │ │
│  └──────────┘  └──────────┘  └────────────────────┘ │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐ │
│  │ Payments │  │ Expenses │  │   Collections      │ │
│  │  Module  │  │  Module  │  │     Module         │ │
│  └──────────┘  └──────────┘  └────────────────────┘ │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐ │
│  │Dashboard │  │ Reports  │  │  Intelligence      │ │
│  │  Module  │  │  Module  │  │     Module         │ │
│  └──────────┘  └──────────┘  └────────────────────┘ │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐ │
│  │ Recovery │  │  Search  │  │     Users          │ │
│  │  Module  │  │  Module  │  │     Module         │ │
│  └──────────┘  └──────────┘  └────────────────────┘ │
└────────────────────┬────────────────────────────────┘
                     │  Mongoose ODM
                     v
┌─────────────────────────────────────────────────────┐
│                    MongoDB                           │
│                                                      │
│  borrowers  loans  payments  expenses  users         │
│  loan_timelines  loan_restructures  followups        │
└─────────────────────────────────────────────────────┘
```

---

## Getting Started

### Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | 18+ |
| MongoDB | 6+ (local or Atlas) |
| npm | 9+ |

### 1. Clone the repository

```bash
git clone https://github.com/your-username/FinanceDesk.git
cd FinanceDesk
```

### 2. Setup Backend

```bash
cd server
cp .env.example .env     # Configure your environment
npm install
npm run start:dev        # Starts on http://localhost:3001
```

**Backend `.env` configuration:**

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/financedesk
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRES_IN=7d
```

### 3. Setup Frontend

```bash
cd client
npm install
npm run dev              # Starts on http://localhost:5173
```

**Frontend `.env` configuration:**

```env
VITE_API_URL=http://localhost:3001/api
```

### 4. Login

A default admin account is auto-created on first server start:

| | |
|---|---|
| **Email** | `admin@financedesk.com` |
| **Password** | `admin123` |

> Change the password after first login via **Profile > Security**.

### URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001/api |
| Swagger Docs | http://localhost:3001/api/docs |
| Health Check | http://localhost:3001/api/health |

---

## API Reference

### Endpoints Summary (63 Total)

| Module | Routes | Key Endpoints |
|--------|:------:|---------------|
| **Auth** | 2 | `POST /auth/login` &middot; `GET /auth/profile` |
| **Users** | 8 | CRUD + password change + photo upload + status toggle |
| **Borrowers** | 6 | CRUD + document upload + stats |
| **Loans** | 13 | CRUD + timeline + restructure + simulation + schedule |
| **Payments** | 5 | Create + list + recent + by-loan + delete (with balance revert) |
| **Expenses** | 6 | CRUD + category stats |
| **Collections** | 2 | Today's collections + summary |
| **Dashboard** | 4 | Summary + recent loans + overdue + collection chart |
| **Reports** | 4 | Daily + monthly + pending loans + borrower history |
| **Recovery** | 5 | Overdue list + borrower recovery + follow-ups + status update |
| **Intelligence** | 7 | Full dashboard + risk + profit + defaults + closing soon |
| **Search** | 1 | Global search across borrowers, loans, users |

> All endpoints are JWT-protected except `POST /auth/login`.
> Full interactive API docs available at **Swagger UI**: `http://localhost:3001/api/docs`

---

## Project Structure

```
FinanceDesk/
│
├── client/                          # Frontend (React + TypeScript + Tailwind)
│   ├── src/
│   │   ├── api/                     # Axios client, centralized endpoints
│   │   ├── components/
│   │   │   ├── guards/              # ProtectedRoute, GuestRoute
│   │   │   ├── layout/              # AppLayout, Navbar, Sidebar, Footer
│   │   │   └── ui/                  # Button, Badge, Modal, Toast, Pagination,
│   │   │                            # Input, ConfirmDialog, EmptyState, Spinner
│   │   ├── context/                 # AuthContext (login/logout/token/profile)
│   │   ├── hooks/                   # useSidebar
│   │   ├── pages/
│   │   │   ├── auth/                # LoginPage, RegisterPage, AuthBrandPanel
│   │   │   ├── borrowers/           # List, Form (5-step), Profile
│   │   │   ├── calculator/          # Interest calculator + rate comparison
│   │   │   ├── collections/         # Daily collection tracker
│   │   │   ├── dashboard/           # Main dashboard with charts
│   │   │   ├── errors/              # 404, 401, 500 pages
│   │   │   ├── expenses/            # List, Form (create/edit)
│   │   │   ├── intelligence/        # Analytics & risk dashboard
│   │   │   ├── loans/               # List, Form (6-step), Details, Timeline,
│   │   │   │                        # Restructure, Simulation
│   │   │   ├── payments/            # List, Record Payment (3-step)
│   │   │   ├── profile/             # Profile edit + password change
│   │   │   ├── recovery/            # Overdue dashboard, Borrower follow-up
│   │   │   ├── reports/             # Daily, Monthly, Pending, History
│   │   │   └── users/               # List, Form, Detail
│   │   ├── routes/                  # AppRouter (all route definitions)
│   │   ├── types/                   # TypeScript interfaces
│   │   └── utils/                   # Helper functions
│   └── package.json
│
├── server/                          # Backend (NestJS + TypeScript)
│   ├── src/
│   │   ├── common/                  # Shared DTOs, interfaces
│   │   ├── config/                  # Database config, Swagger config
│   │   ├── modules/
│   │   │   ├── auth/                # JWT strategy, guard, login service
│   │   │   ├── borrowers/           # Schema, CRUD service, controller
│   │   │   ├── collections/         # Daily collection queries
│   │   │   ├── dashboard/           # Aggregated metrics & charts
│   │   │   ├── expenses/            # Schema, CRUD, category stats
│   │   │   ├── intelligence/        # Risk scoring, profit analysis, defaults
│   │   │   ├── loans/               # Schema, CRUD, timeline, restructure
│   │   │   ├── payments/            # Schema, recording, balance updates
│   │   │   ├── recovery/            # Overdue detection, follow-ups
│   │   │   ├── reports/             # Daily, monthly, pending, history
│   │   │   ├── search/              # Global search across collections
│   │   │   └── users/               # Schema, CRUD, photo, password, seed
│   │   ├── utils/                   # UUID generators
│   │   ├── app.module.ts            # Root module (all imports)
│   │   └── main.ts                  # Bootstrap, CORS, Swagger, validation
│   ├── uploads/                     # File storage (user photos)
│   └── package.json
│
├── docs/                            # Project documentation (12 files)
├── screenshots/                     # Application screenshots
└── README.md
```

---

## Database Schema

### Collections

| Collection | Key Fields | Description |
|-----------|------------|-------------|
| **users** | name, email, password, phone, photo, status | Admin accounts |
| **borrowers** | code, fullName, mobile, address, KYC docs, reference, riskLevel | Borrower profiles |
| **loans** | loanId, borrower, loanType, interestMethod, amounts, duration, status, balance | Loan records |
| **payments** | loan, borrower, amount, paymentDate, paymentType, paymentMethod | Payment transactions |
| **expenses** | title, amount, category, date | Business expenses |
| **loan_timelines** | loan, eventType, title, amount, balanceAfter | Loan event history |
| **loan_restructures** | loan, restructureType, before/after snapshots | Restructure records |
| **recovery_followups** | loan, borrower, followupType, notes | Recovery follow-ups |

### Key Indexes

```
loans.borrower        -> Fast borrower loan lookup
loans.status          -> Filter active/overdue/closed
payments.loan         -> Payment history per loan
payments.borrower     -> Payment history per borrower
payments.paymentDate  -> Date-range queries
borrowers.mobile      -> Unique borrower lookup
borrowers.code        -> Auto-generated borrower code
```

---

## Workflow

This is how the system mirrors the real-world private finance process:

```
Step 1   Register Borrower
         ├── Personal details + phone
         ├── Address (line 1-4, city, state, pincode)
         ├── KYC (Aadhaar, PAN, Voter ID, DL)
         ├── Document uploads (photos/scans)
         └── Reference person + risk level
              │
Step 2   Create Loan
         ├── Select borrower
         ├── Choose loan type (Hand/Daily/Weekly/Monthly/Bullet)
         ├── Set interest method & rate
         ├── Set collection schedule & start date
         ├── Enter disbursement details
         └── Review & confirm (auto-calculated)
              │
Step 3   System Calculates
         ├── Total interest
         ├── Total payable
         ├── Disbursed amount (after advance deduction)
         ├── End date
         └── Payment schedule (daily/weekly/monthly)
              │
Step 4   Collect Payments
         ├── Daily collection view (who to collect today)
         ├── Record payment (cash/UPI/bank/cheque)
         ├── Auto-update loan balance
         └── Auto-close loan when fully paid
              │
Step 5   Monitor & Manage
         ├── Dashboard (profit, collections, overdue)
         ├── Intelligence (risk, defaults, trends)
         ├── Reports (daily, monthly, pending)
         └── Recovery (overdue follow-ups)
```

---

## Documentation

Full project specs available in `docs/`:

| # | Document | Description |
|---|----------|-------------|
| 01 | [Project Overview](docs/01-project-overview.md) | Purpose, workflow, modules, business rules |
| 02 | [Tech Stack](docs/02-tech-stack.md) | Technologies, libraries, folder structures |
| 03 | [Database Schema](docs/03-database-schema.md) | Collections, fields, indexes, relationships |
| 04 | [API Reference](docs/04-api-reference.md) | All endpoints with request/response examples |
| 05 | [Sprint Plan](docs/05-sprint-plan.md) | 8-week development plan with task checklists |
| 06 | [UI Pages & Layout](docs/06-ui-pages-layout.md) | Wireframes for all 14+ pages |
| 07 | [Loan Calculation Engine](docs/07-loan-calculation-engine.md) | All interest types with formulas and code |
| 08 | [Future & Advanced Plan](docs/08-future-advanced-plan.md) | 7-phase roadmap (mobile, WhatsApp, multi-branch) |
| 09 | [Security Plan](docs/09-security-plan.md) | JWT, encryption, file security, production checklist |
| 10 | [Deployment Guide](docs/10-deployment-guide.md) | VPS, Docker, Railway setup with backup strategy |
| 11 | [Glossary](docs/11-glossary.md) | Business and technical terms reference |
| 12 | [Error Handling](docs/12-error-handling.md) | Error format, exceptions, frontend handling |

---

## Future Roadmap

| Phase | Features | Timeline |
|-------|----------|----------|
| **Phase 2** | Multi-admin roles, loan renewal, bulk payments, borrower tags | Weeks 9-12 |
| **Phase 3** | Mobile app (React Native), WhatsApp reminders, SMS alerts | Weeks 13-16 |
| **Phase 4** | Borrower risk scoring, profit forecasting, advanced analytics | Weeks 17-20 |
| **Phase 5** | Multi-branch support, audit trail, data export, custom fields | Weeks 21-24 |
| **Phase 6** | UPI payment integration, accounting export, cloud deployment | Weeks 25-28 |
| **Phase 7** | Gold loan support, group lending, compound interest, penalties | Ongoing |

---

## Contributing

This is a private project. For access or collaboration inquiries, please contact the repository owner.

## License

Private project. Not for redistribution.

---

<p align="center">
  <strong>Built with purpose for private finance owners.</strong><br/>
  <sub>FinanceDesk — Your digital ledger, reimagined.</sub>
</p>
