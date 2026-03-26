# FinanceDesk — API Reference

Base URL: `http://localhost:3001/api`

All protected routes require: `Authorization: Bearer <jwt_token>`

---

## 1. Authentication

### POST /api/auth/login
Login and receive JWT token.

**Body:**
```json
{
  "email": "admin@financedesk.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1...",
  "admin": {
    "id": "64a...",
    "name": "Admin",
    "email": "admin@financedesk.com"
  }
}
```

### GET /api/auth/profile
Get current admin profile. **Protected.**

**Response (200):**
```json
{
  "id": "64a...",
  "name": "Admin",
  "email": "admin@financedesk.com",
  "role": "owner"
}
```

---

## 2. Borrowers

### POST /api/borrowers
Create a new borrower. **Protected.**

**Body:**
```json
{
  "name": "Rajesh Kumar",
  "phone": "9876543210",
  "address": "123 Main St, Chennai",
  "reference_name": "Suresh",
  "reference_phone": "9876543211",
  "notes": "Referred by Suresh"
}
```

**Response (201):** Created borrower object.

### GET /api/borrowers
List all borrowers. **Protected.**

**Query Params:**
| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Search by name or phone |
| `status` | string | Filter: `active`, `inactive` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |

**Response (200):**
```json
{
  "data": [...],
  "total": 150,
  "page": 1,
  "limit": 20,
  "totalPages": 8
}
```

### GET /api/borrowers/:id
Get borrower by ID with loan summary. **Protected.**

**Response (200):**
```json
{
  "borrower": { ... },
  "loans": {
    "active": 2,
    "closed": 5,
    "overdue": 1,
    "total_outstanding": 250000
  }
}
```

### PUT /api/borrowers/:id
Update borrower details. **Protected.**

### DELETE /api/borrowers/:id
Soft delete (set status to inactive). **Protected.**

---

## 3. Borrower Documents

### POST /api/borrowers/:id/documents
Upload a document. **Protected.** Multipart form data.

**Form Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `file` | File | The document file |
| `document_type` | string | `aadhaar`, `pan`, `driving_license`, `agreement`, `photo`, `other` |
| `document_number` | string | Optional ID number |

**Response (201):** Created document object.

### GET /api/borrowers/:id/documents
List all documents for a borrower. **Protected.**

**Response (200):**
```json
[
  {
    "id": "64b...",
    "document_type": "aadhaar",
    "document_number": "1234 5678 9012",
    "file_url": "/uploads/borrower/64a.../aadhaar.png",
    "uploaded_at": "2026-01-15T10:30:00Z"
  }
]
```

### GET /api/documents/:docId/download
Download a specific document file. **Protected.**

### DELETE /api/documents/:docId
Delete a document. **Protected.**

---

## 4. Loans

### POST /api/loans
Create a new loan. **Protected.**

**Body:**
```json
{
  "borrower_id": "64a...",
  "loan_amount": 100000,
  "interest_type": "MONTHLY_FLAT",
  "interest_rate": 5,
  "duration_months": 6,
  "start_date": "2026-03-24",
  "notes": "Personal loan"
}
```

**Response (201):**
```json
{
  "id": "64c...",
  "borrower_id": "64a...",
  "loan_amount": 100000,
  "interest_type": "MONTHLY_FLAT",
  "interest_rate": 5,
  "duration_months": 6,
  "monthly_interest": 5000,
  "total_interest": 30000,
  "total_payable": 130000,
  "disbursed_amount": 100000,
  "remaining_balance": 130000,
  "start_date": "2026-03-24",
  "end_date": "2026-09-24",
  "status": "active"
}
```

### GET /api/loans
List all loans. **Protected.**

**Query Params:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | `active`, `closed`, `overdue` |
| `borrower_id` | string | Filter by borrower |
| `page` | number | Page number |
| `limit` | number | Items per page |

### GET /api/loans/:id
Get loan details with payment history. **Protected.**

**Response (200):**
```json
{
  "loan": { ... },
  "payments": [...],
  "timeline": [
    { "event": "loan_created", "date": "2026-03-24", "amount": 100000 },
    { "event": "payment", "date": "2026-04-24", "amount": 5000, "balance": 125000 },
    { "event": "payment", "date": "2026-05-24", "amount": 5000, "balance": 120000 }
  ]
}
```

### PUT /api/loans/:id
Update loan details (notes, dates). **Protected.**

### POST /api/loans/:id/close
Manually close a loan. **Protected.**

---

## 5. Loan Simulation

### POST /api/loans/simulate
Preview loan calculations without creating. **Protected.**

**Body:**
```json
{
  "loan_amount": 100000,
  "interest_type": "MONTHLY_FLAT",
  "interest_rate": 5,
  "duration_months": 6
}
```

**Response (200):**
```json
{
  "monthly_interest": 5000,
  "total_interest": 30000,
  "total_payable": 130000,
  "schedule": [
    { "month": 1, "interest": 5000, "payment": 5000 },
    { "month": 2, "interest": 5000, "payment": 5000 },
    { "month": 3, "interest": 5000, "payment": 5000 },
    { "month": 4, "interest": 5000, "payment": 5000 },
    { "month": 5, "interest": 5000, "payment": 5000 },
    { "month": 6, "interest": 5000, "payment": 5000 },
    { "final": true, "payment": 100000 }
  ]
}
```

### POST /api/loans/simulate/compare
Compare profit at different interest rates. **Protected.**

**Body:**
```json
{
  "loan_amount": 100000,
  "interest_type": "MONTHLY_FLAT",
  "duration_months": 6,
  "rates": [3, 4, 5, 6]
}
```

**Response (200):**
```json
{
  "comparisons": [
    { "rate": 3, "total_interest": 18000, "total_payable": 118000 },
    { "rate": 4, "total_interest": 24000, "total_payable": 124000 },
    { "rate": 5, "total_interest": 30000, "total_payable": 130000 },
    { "rate": 6, "total_interest": 36000, "total_payable": 136000 }
  ]
}
```

---

## 6. Payments

### POST /api/payments
Record a payment. **Protected.**

**Body:**
```json
{
  "loan_id": "64c...",
  "amount": 5000,
  "payment_type": "interest_only",
  "payment_method": "cash",
  "payment_date": "2026-04-24",
  "notes": "Monthly interest payment"
}
```

**Response (201):**
```json
{
  "id": "64d...",
  "loan_id": "64c...",
  "amount": 5000,
  "balance_before": 130000,
  "balance_after": 125000,
  "payment_date": "2026-04-24"
}
```

### GET /api/loans/:id/payments
Get all payments for a loan. **Protected.**

### GET /api/payments
List all payments (with filters). **Protected.**

**Query Params:**
| Param | Type | Description |
|-------|------|-------------|
| `loan_id` | string | Filter by loan |
| `borrower_id` | string | Filter by borrower |
| `from_date` | string | Start date |
| `to_date` | string | End date |
| `payment_method` | string | Filter by method |
| `page` | number | Page number |
| `limit` | number | Items per page |

---

## 7. Expenses

### POST /api/expenses
Create an expense. **Protected.**

**Body:**
```json
{
  "title": "Office Rent - March",
  "amount": 15000,
  "category": "office_rent",
  "date": "2026-03-01",
  "notes": "Monthly rent"
}
```

### GET /api/expenses
List expenses with filters. **Protected.**

**Query Params:**
| Param | Type | Description |
|-------|------|-------------|
| `category` | string | Filter by category |
| `from_date` | string | Start date |
| `to_date` | string | End date |
| `page` | number | Page number |
| `limit` | number | Items per page |

### PUT /api/expenses/:id
Update an expense. **Protected.**

### DELETE /api/expenses/:id
Delete an expense. **Protected.**

---

## 8. Dashboard

### GET /api/dashboard/summary
Get dashboard overview. **Protected.**

**Response (200):**
```json
{
  "total_loan_given": 4500000,
  "total_collected": 2820000,
  "total_profit": 640000,
  "total_expenses": 180000,
  "net_profit": 460000,
  "active_loans": 45,
  "overdue_loans": 8,
  "closed_loans": 120,
  "today_collection": 120000,
  "today_disbursed": 300000
}
```

### GET /api/dashboard/recent-loans
Get recently created loans. **Protected.**

### GET /api/dashboard/overdue-loans
Get list of overdue loans. **Protected.**

### GET /api/dashboard/collection-chart
Get collection data for chart rendering. **Protected.**

**Query Params:** `period` = `week` | `month` | `year`

---

## 9. Reports

### GET /api/reports/daily
Daily report. **Protected.**

**Query Params:** `date` (default: today)

**Response (200):**
```json
{
  "date": "2026-03-24",
  "collections": 120000,
  "loans_given": 300000,
  "expenses": 5000,
  "payments": [...],
  "new_loans": [...]
}
```

### GET /api/reports/monthly
Monthly profit report. **Protected.**

**Query Params:** `month`, `year`

### GET /api/reports/pending-loans
All loans with pending balance. **Protected.**

### GET /api/reports/loan-history/:borrowerId
Complete loan history for a borrower. **Protected.**

---

## Error Response Format

All errors follow this structure:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "phone", "message": "Phone number is required" }
  ]
}
```

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (no/invalid token) |
| 404 | Not Found |
| 500 | Internal Server Error |
