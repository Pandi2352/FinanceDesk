# FinanceDesk — Database Schema (MongoDB)

## Collections Overview

| Collection | Description |
|-----------|-------------|
| `admins` | System admin accounts |
| `borrowers` | Borrower profiles |
| `borrower_documents` | Borrower ID proof files |
| `loans` | Loan records |
| `payments` | Payment transactions |
| `expenses` | Business expenses |

---

## 1. Admins

```typescript
{
  _id: ObjectId,
  name: string,                   // Admin full name
  email: string,                  // Unique, used for login
  password: string,               // Bcrypt hashed
  role: 'owner' | 'admin',       // Future: multi-admin support
  created_at: Date,
  updated_at: Date
}
```

**Indexes:** `email` (unique)

---

## 2. Borrowers

```typescript
{
  _id: ObjectId,
  name: string,                   // Full name
  phone: string,                  // Primary contact (unique)
  alternate_phone?: string,       // Optional secondary number
  address: string,                // Full address
  city?: string,
  reference_name: string,         // Guarantor / reference person
  reference_phone: string,        // Reference contact number
  notes?: string,                 // Admin notes
  status: 'active' | 'inactive', // Soft delete support
  created_at: Date,
  updated_at: Date
}
```

**Indexes:** `phone` (unique), `name` (text index for search)

---

## 3. Borrower Documents

```typescript
{
  _id: ObjectId,
  borrower_id: ObjectId,          // Reference to borrowers collection
  document_type: 'aadhaar' | 'pan' | 'driving_license' | 'agreement' | 'photo' | 'other',
  document_number?: string,       // ID number (e.g., Aadhaar number)
  file_url: string,               // File path or S3 URL
  file_name: string,              // Original filename
  file_size: number,              // Size in bytes
  mime_type: string,              // e.g., image/png, application/pdf
  uploaded_at: Date
}
```

**Indexes:** `borrower_id`, `document_type`

---

## 4. Loans

```typescript
{
  _id: ObjectId,
  borrower_id: ObjectId,          // Reference to borrowers collection

  // Loan basics
  loan_amount: number,            // Principal amount (e.g., 100000)
  interest_type: 'MONTHLY_FLAT' | 'DAILY' | 'WEEKLY_COLLECTION' | 'ADVANCE' | 'BULLET' | 'CUSTOM',
  interest_rate?: number,         // Percentage (e.g., 5 for 5%)
  daily_interest?: number,        // Fixed daily interest amount

  // Duration
  duration_months?: number,       // For monthly/bullet loans
  duration_days?: number,         // For daily interest loans
  duration_weeks?: number,        // For weekly collection loans

  // Calculated fields
  advance_interest?: number,      // Deducted upfront for ADVANCE type
  disbursed_amount: number,       // Actual amount given to borrower
  total_interest: number,         // Total interest over full duration
  total_payable: number,          // loan_amount + total_interest
  custom_total?: number,          // For CUSTOM type — owner-defined total

  // Schedule
  monthly_interest?: number,      // Monthly interest amount (for MONTHLY_FLAT, BULLET)
  weekly_payment?: number,        // Weekly payment amount (for WEEKLY_COLLECTION)

  // Dates
  start_date: Date,               // Loan disbursement date
  end_date: Date,                 // Expected completion date
  closed_date?: Date,             // Actual closure date

  // Tracking
  total_paid: number,             // Sum of all payments (updated on each payment)
  remaining_balance: number,      // total_payable - total_paid (updated on each payment)

  // Status
  status: 'active' | 'closed' | 'overdue',

  notes?: string,                 // Admin notes about this loan
  created_at: Date,
  updated_at: Date
}
```

**Indexes:** `borrower_id`, `status`, `end_date`, `start_date`

---

## 5. Payments

```typescript
{
  _id: ObjectId,
  loan_id: ObjectId,              // Reference to loans collection
  borrower_id: ObjectId,          // Denormalized for quick lookup

  amount: number,                 // Payment amount
  payment_type: 'interest_only' | 'partial' | 'full' | 'closing',
  payment_method: 'cash' | 'upi' | 'bank_transfer' | 'other',

  // Balance snapshot at time of payment
  balance_before: number,         // Balance before this payment
  balance_after: number,          // Balance after this payment

  payment_date: Date,             // When payment was received
  notes?: string,                 // Admin notes
  created_at: Date
}
```

**Indexes:** `loan_id`, `borrower_id`, `payment_date`

---

## 6. Expenses

```typescript
{
  _id: ObjectId,
  title: string,                  // Expense description
  amount: number,                 // Expense amount
  category: 'office_rent' | 'fuel' | 'salary' | 'phone' | 'travel' | 'legal' | 'other',
  date: Date,                     // Expense date
  notes?: string,                 // Additional details
  created_at: Date,
  updated_at: Date
}
```

**Indexes:** `date`, `category`

---

## Entity Relationship

```
admins (standalone)

borrowers
  ├── 1:N → borrower_documents
  └── 1:N → loans
                └── 1:N → payments

expenses (standalone)
```

---

## Calculation Formulas Reference

### Monthly Flat Interest
```
monthly_interest = loan_amount × (interest_rate / 100)
total_interest = monthly_interest × duration_months
total_payable = loan_amount + total_interest
```

### Daily Interest
```
total_interest = daily_interest × duration_days
total_payable = loan_amount + total_interest
```

### Weekly Collection
```
total_interest = loan_amount × (interest_rate / 100)
total_payable = loan_amount + total_interest
weekly_payment = total_payable / duration_weeks
```

### Advance Interest
```
advance_interest = loan_amount × (interest_rate / 100)
disbursed_amount = loan_amount - advance_interest
total_payable = loan_amount
```

### Bullet Loan
```
monthly_interest = loan_amount × (interest_rate / 100)
total_interest = monthly_interest × duration_months
final_payment = loan_amount + total_interest
(borrower pays only interest monthly, principal + interest at end)
```

### Custom Loan
```
total_payable = custom_total (set by owner)
total_interest = custom_total - loan_amount
```

### Balance
```
remaining_balance = total_payable - total_paid
```

### Overdue Detection
```
if (today > end_date AND remaining_balance > 0) → status = 'overdue'
```
