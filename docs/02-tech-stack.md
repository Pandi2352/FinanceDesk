# FinanceDesk — Tech Stack

## Overview

| Layer | Technology |
|-------|-----------|
| Frontend | React 18+ with TypeScript |
| Styling | Tailwind CSS 3+ |
| State Management | React Context / Zustand |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Backend | NestJS (Node.js framework) |
| Language | TypeScript (full-stack) |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT (JSON Web Tokens) |
| File Storage | Local filesystem (dev) / AWS S3 (prod) |
| API Format | REST API |
| Package Manager | pnpm |

---

## Frontend — React + TypeScript + Tailwind

### Why React?
- Component-based architecture fits the modular UI (dashboard, borrower list, loan details)
- Large ecosystem for charts, tables, forms
- TypeScript adds type safety for financial calculations

### Why Tailwind CSS?
- Utility-first approach — fast UI development
- Consistent design without writing custom CSS
- Easy responsive design
- Small production bundle with purging

### Key Frontend Libraries

| Library | Purpose |
|---------|---------|
| `react-router-dom` | Client-side routing |
| `axios` | HTTP requests to backend API |
| `zustand` or `@tanstack/react-query` | State / server-state management |
| `recharts` or `chart.js` | Dashboard charts |
| `react-hook-form` + `zod` | Form handling + validation |
| `react-hot-toast` | Notifications |
| `@tanstack/react-table` | Data tables (borrower list, payment history) |
| `date-fns` | Date manipulation for loan calculations |
| `lucide-react` | Icons |

### Frontend Folder Structure

```
frontend/
├── public/
├── src/
│   ├── api/                  # Axios instance + API call functions
│   │   ├── axios.ts
│   │   ├── auth.api.ts
│   │   ├── borrower.api.ts
│   │   ├── loan.api.ts
│   │   ├── payment.api.ts
│   │   ├── expense.api.ts
│   │   └── report.api.ts
│   ├── components/           # Reusable UI components
│   │   ├── ui/               # Button, Input, Modal, Card, Table
│   │   ├── layout/           # Sidebar, Header, PageWrapper
│   │   ├── charts/           # Dashboard chart components
│   │   └── forms/            # Borrower form, Loan form, Payment form
│   ├── pages/                # Route-level page components
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── BorrowerListPage.tsx
│   │   ├── BorrowerProfilePage.tsx
│   │   ├── LoanListPage.tsx
│   │   ├── CreateLoanPage.tsx
│   │   ├── LoanDetailsPage.tsx
│   │   ├── PaymentHistoryPage.tsx
│   │   ├── ExpensePage.tsx
│   │   └── ReportsPage.tsx
│   ├── hooks/                # Custom React hooks
│   ├── store/                # Zustand stores or context
│   ├── types/                # TypeScript interfaces/types
│   ├── utils/                # Helper functions
│   ├── constants/            # App constants
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css             # Tailwind directives
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## Backend — NestJS + TypeScript

### Why NestJS?
- Modular architecture maps directly to business modules (borrower, loan, payment)
- Built-in dependency injection
- TypeScript-first
- Decorator-based routing and validation
- Built-in guards for JWT auth
- Great for REST APIs

### Key Backend Libraries

| Library | Purpose |
|---------|---------|
| `@nestjs/mongoose` | MongoDB integration via Mongoose |
| `@nestjs/jwt` + `@nestjs/passport` | JWT authentication |
| `class-validator` + `class-transformer` | DTO validation |
| `multer` / `@nestjs/platform-express` | File upload handling |
| `bcrypt` | Password hashing |
| `helmet` | Security headers |
| `@nestjs/config` | Environment configuration |

### Backend Module Structure

```
backend/
├── src/
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts
│   │   ├── jwt-auth.guard.ts
│   │   └── dto/
│   ├── borrower/
│   │   ├── borrower.module.ts
│   │   ├── borrower.controller.ts
│   │   ├── borrower.service.ts
│   │   ├── borrower.schema.ts
│   │   └── dto/
│   ├── borrower-document/
│   │   ├── borrower-document.module.ts
│   │   ├── borrower-document.controller.ts
│   │   ├── borrower-document.service.ts
│   │   ├── borrower-document.schema.ts
│   │   └── dto/
│   ├── loan/
│   │   ├── loan.module.ts
│   │   ├── loan.controller.ts
│   │   ├── loan.service.ts
│   │   ├── loan.schema.ts
│   │   ├── loan-calculator.service.ts
│   │   ├── loan.types.ts
│   │   ├── loan.utils.ts
│   │   └── dto/
│   ├── payment/
│   │   ├── payment.module.ts
│   │   ├── payment.controller.ts
│   │   ├── payment.service.ts
│   │   ├── payment.schema.ts
│   │   └── dto/
│   ├── expense/
│   │   ├── expense.module.ts
│   │   ├── expense.controller.ts
│   │   ├── expense.service.ts
│   │   ├── expense.schema.ts
│   │   └── dto/
│   ├── report/
│   │   ├── report.module.ts
│   │   ├── report.controller.ts
│   │   └── report.service.ts
│   ├── common/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   └── pipes/
│   ├── app.module.ts
│   └── main.ts
├── uploads/                  # Local file storage (dev)
├── .env
├── nest-cli.json
├── tsconfig.json
└── package.json
```

---

## Database — MongoDB

### Why MongoDB?
- Flexible schema suits varying loan types
- Easy to store nested data (payment history within loan context)
- Good with document-heavy operations (borrower documents)
- Scales well for the expected data volume

### Collections

| Collection | Purpose |
|-----------|---------|
| `admins` | Admin user accounts |
| `borrowers` | Borrower profiles |
| `borrower_documents` | ID proof files metadata |
| `loans` | Loan records |
| `payments` | Payment transactions |
| `expenses` | Business expenses |

### Indexes Required

```
loans.borrower_id       → Fast borrower loan lookup
loans.status            → Filter active/overdue loans
payments.loan_id        → Fast payment history lookup
borrowers.phone         → Unique borrower lookup
```

---

## File Storage

### Development
```
uploads/
  borrower/
    {borrower_id}/
      aadhaar.png
      pan.png
      agreement.jpg
      photo.jpg
```

### Production
- AWS S3 bucket with presigned URLs
- Or any S3-compatible storage (MinIO, DigitalOcean Spaces)

---

## Development Tools

| Tool | Purpose |
|------|---------|
| VS Code | IDE |
| Postman / Thunder Client | API testing |
| MongoDB Compass | Database GUI |
| Git + GitHub | Version control |
| ESLint + Prettier | Code formatting |
| Vite | Frontend build tool |
| pnpm | Package manager |

---

## Environment Variables

### Backend (.env)
```
PORT=3001
MONGODB_URI=mongodb://localhost:27017/financedesk
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3001/api
```
