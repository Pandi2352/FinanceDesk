# FinanceDesk — Error Handling & Validation

## Overview

Consistent error handling across the entire application ensures predictable API responses, clear user feedback, and easier debugging.

---

## Standard Error Response Format

Every API error follows this structure:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "phone",
      "message": "Phone number is required"
    },
    {
      "field": "name",
      "message": "Name must be at least 2 characters"
    }
  ],
  "timestamp": "2026-03-24T10:30:00.000Z",
  "path": "/api/borrowers"
}
```

### Fields

| Field | Type | Always Present | Description |
|-------|------|---------------|-------------|
| `statusCode` | number | Yes | HTTP status code |
| `message` | string | Yes | Human-readable summary |
| `errors` | array | No | Field-level errors (validation only) |
| `timestamp` | string | Yes | ISO 8601 timestamp |
| `path` | string | Yes | API endpoint that was called |

---

## HTTP Status Codes Used

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT |
| 201 | Created | Successful POST (new resource) |
| 400 | Bad Request | Validation error, invalid input |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Duplicate entry (e.g., phone number already exists) |
| 413 | Payload Too Large | File upload exceeds size limit |
| 415 | Unsupported Media Type | Invalid file type uploaded |
| 422 | Unprocessable Entity | Business logic error (e.g., payment exceeds balance) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server failure |

---

## Backend Error Handling

### Global Exception Filter

Catches all unhandled exceptions and formats them consistently.

```typescript
// src/common/filters/http-exception.filter.ts

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || message;
        errors = (exceptionResponse as any).errors;
      }
    }

    response.status(status).json({
      statusCode: status,
      message,
      errors,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
```

### Register Globally in main.ts

```typescript
app.useGlobalFilters(new AllExceptionsFilter());
```

---

## Validation Errors (DTO)

### Validation Pipe Setup

```typescript
// main.ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,           // Strip unknown properties
    forbidNonWhitelisted: true,// Throw if unknown properties sent
    transform: true,           // Auto-transform types
    exceptionFactory: (errors) => {
      const formatted = errors.map((err) => ({
        field: err.property,
        message: Object.values(err.constraints || {}).join(', '),
      }));
      return new BadRequestException({
        message: 'Validation failed',
        errors: formatted,
      });
    },
  }),
);
```

### Example DTO with Validators

```typescript
// src/borrower/dto/create-borrower.dto.ts

import { IsString, IsNotEmpty, MinLength, Matches, IsOptional } from 'class-validator';

export class CreateBorrowerDto {
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Phone number is required' })
  @Matches(/^[6-9]\d{9}$/, { message: 'Invalid Indian phone number' })
  phone: string;

  @IsString()
  @IsNotEmpty({ message: 'Address is required' })
  address: string;

  @IsString()
  @IsNotEmpty({ message: 'Reference name is required' })
  reference_name: string;

  @IsString()
  @IsNotEmpty({ message: 'Reference phone is required' })
  @Matches(/^[6-9]\d{9}$/, { message: 'Invalid reference phone number' })
  reference_phone: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
```

### Validation Error Response Example

```
POST /api/borrowers
Body: { "name": "", "phone": "123" }
```

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "name", "message": "Name must be at least 2 characters" },
    { "field": "phone", "message": "Invalid Indian phone number" },
    { "field": "address", "message": "Address is required" },
    { "field": "reference_name", "message": "Reference name is required" },
    { "field": "reference_phone", "message": "Reference phone is required" }
  ],
  "timestamp": "2026-03-24T10:30:00.000Z",
  "path": "/api/borrowers"
}
```

---

## Business Logic Errors

Custom exceptions for domain-specific errors.

### Custom Exception Classes

```typescript
// src/common/exceptions/business.exceptions.ts

import { HttpException, HttpStatus } from '@nestjs/common';

export class DuplicatePhoneException extends HttpException {
  constructor(phone: string) {
    super(
      {
        message: `Borrower with phone ${phone} already exists`,
        errors: [{ field: 'phone', message: 'Phone number already registered' }],
      },
      HttpStatus.CONFLICT,
    );
  }
}

export class LoanNotFoundException extends HttpException {
  constructor(id: string) {
    super(
      { message: `Loan with ID ${id} not found` },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class LoanAlreadyClosedException extends HttpException {
  constructor(id: string) {
    super(
      { message: `Loan ${id} is already closed` },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class PaymentExceedsBalanceException extends HttpException {
  constructor(amount: number, balance: number) {
    super(
      {
        message: `Payment amount ₹${amount} exceeds remaining balance ₹${balance}`,
        errors: [{ field: 'amount', message: `Maximum allowed: ₹${balance}` }],
      },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class InvalidInterestTypeException extends HttpException {
  constructor(type: string) {
    super(
      {
        message: `Invalid interest type: ${type}`,
        errors: [{ field: 'interest_type', message: 'Must be one of: MONTHLY_FLAT, DAILY, WEEKLY_COLLECTION, ADVANCE, BULLET, CUSTOM' }],
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class BorrowerHasActiveLoansException extends HttpException {
  constructor(id: string) {
    super(
      { message: `Cannot delete borrower ${id} — has active loans` },
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  }
}

export class InvalidFileTypeException extends HttpException {
  constructor(mime: string) {
    super(
      {
        message: `File type ${mime} is not allowed`,
        errors: [{ field: 'file', message: 'Allowed types: image/png, image/jpeg, application/pdf' }],
      },
      HttpStatus.UNSUPPORTED_MEDIA_TYPE,
    );
  }
}

export class FileTooLargeException extends HttpException {
  constructor(size: number, maxSize: number) {
    super(
      {
        message: `File size ${(size / 1024 / 1024).toFixed(1)}MB exceeds limit of ${(maxSize / 1024 / 1024).toFixed(0)}MB`,
        errors: [{ field: 'file', message: `Maximum file size: ${(maxSize / 1024 / 1024).toFixed(0)}MB` }],
      },
      HttpStatus.PAYLOAD_TOO_LARGE,
    );
  }
}
```

### Usage in Services

```typescript
// borrower.service.ts
async create(dto: CreateBorrowerDto) {
  const existing = await this.borrowerModel.findOne({ phone: dto.phone });
  if (existing) {
    throw new DuplicatePhoneException(dto.phone);
  }
  return this.borrowerModel.create(dto);
}

// payment.service.ts
async addPayment(dto: CreatePaymentDto) {
  const loan = await this.loanModel.findById(dto.loan_id);
  if (!loan) throw new LoanNotFoundException(dto.loan_id);
  if (loan.status === 'closed') throw new LoanAlreadyClosedException(dto.loan_id);
  if (dto.amount > loan.remaining_balance) {
    throw new PaymentExceedsBalanceException(dto.amount, loan.remaining_balance);
  }
  // ... proceed with payment
}
```

---

## Authentication Errors

| Scenario | Status | Message |
|----------|--------|---------|
| No token provided | 401 | `Authentication token is required` |
| Token expired | 401 | `Token has expired, please login again` |
| Token invalid/tampered | 401 | `Invalid authentication token` |
| Insufficient role | 403 | `You do not have permission to perform this action` |

### Response Examples

```json
{
  "statusCode": 401,
  "message": "Authentication token is required",
  "timestamp": "2026-03-24T10:30:00.000Z",
  "path": "/api/borrowers"
}
```

```json
{
  "statusCode": 403,
  "message": "You do not have permission to perform this action",
  "timestamp": "2026-03-24T10:30:00.000Z",
  "path": "/api/admin/settings"
}
```

---

## File Upload Errors

| Scenario | Status | Message |
|----------|--------|---------|
| No file attached | 400 | `File is required` |
| Invalid file type | 415 | `File type image/gif is not allowed` |
| File too large | 413 | `File size 8.5MB exceeds limit of 5MB` |
| Invalid document type | 400 | `Document type must be one of: aadhaar, pan, driving_license, agreement, photo, other` |

---

## Loan Validation Errors

| Scenario | Status | Message |
|----------|--------|---------|
| Missing loan amount | 400 | `Loan amount is required` |
| Loan amount <= 0 | 400 | `Loan amount must be greater than 0` |
| Invalid interest type | 400 | `Invalid interest type: INVALID` |
| Missing rate for monthly loan | 400 | `Interest rate is required for MONTHLY_FLAT type` |
| Missing duration | 400 | `Duration is required` |
| Borrower not found | 404 | `Borrower with ID xxx not found` |
| Payment on closed loan | 422 | `Loan xxx is already closed` |
| Payment exceeds balance | 422 | `Payment amount ₹15,000 exceeds remaining balance ₹10,000` |
| Delete borrower with active loans | 422 | `Cannot delete borrower xxx — has active loans` |

---

## Frontend Error Handling

### Axios Interceptor

```typescript
// src/api/axios.ts

import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Request interceptor — attach JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    switch (status) {
      case 401:
        // Token expired — redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
        toast.error('Session expired. Please login again.');
        break;

      case 403:
        toast.error('You do not have permission for this action.');
        break;

      case 404:
        toast.error(data?.message || 'Resource not found.');
        break;

      case 409:
        // Duplicate — show field-level error
        toast.error(data?.message || 'Duplicate entry.');
        break;

      case 422:
        // Business logic error
        toast.error(data?.message || 'Operation not allowed.');
        break;

      case 429:
        toast.error('Too many requests. Please wait and try again.');
        break;

      case 500:
        toast.error('Something went wrong. Please try again later.');
        break;

      default:
        toast.error(data?.message || 'An error occurred.');
    }

    return Promise.reject(error);
  },
);

export default api;
```

### Form Validation Error Display

```typescript
// Helper to map API validation errors to form fields
function mapApiErrors(apiErrors: { field: string; message: string }[]) {
  const fieldErrors: Record<string, string> = {};
  apiErrors.forEach((err) => {
    fieldErrors[err.field] = err.message;
  });
  return fieldErrors;
}

// Usage in form submit handler
async function handleSubmit(data: CreateBorrowerInput) {
  try {
    await api.post('/borrowers', data);
    toast.success('Borrower created successfully');
    navigate('/borrowers');
  } catch (error) {
    if (error.response?.status === 400 && error.response.data.errors) {
      const fieldErrors = mapApiErrors(error.response.data.errors);
      // Set errors on form fields (react-hook-form)
      Object.entries(fieldErrors).forEach(([field, message]) => {
        setError(field, { message });
      });
    }
    // Other errors handled by axios interceptor
  }
}
```

### UI Error States

| State | What to Show |
|-------|-------------|
| **Form validation** | Red border on field + error message below field |
| **API error (toast)** | Toast notification at top-right, auto-dismiss after 5s |
| **Empty list** | Illustration + "No borrowers found" + action button |
| **Page not found** | 404 page with "Go to Dashboard" link |
| **Network error** | "Unable to connect. Check your internet connection." |
| **Loading failed** | "Failed to load data. [Retry]" button |

---

## Error Handling Checklist

### Backend
- [ ] Global exception filter registered
- [ ] Validation pipe with custom error factory
- [ ] Custom business exceptions for all domain errors
- [ ] No stack traces in production responses
- [ ] Sensitive data never in error messages (passwords, tokens)
- [ ] All database operations wrapped in try-catch
- [ ] File upload validation (type, size) before processing
- [ ] 404 for all missing resources (not generic 500)

### Frontend
- [ ] Axios interceptor handles all status codes
- [ ] 401 redirects to login
- [ ] Form fields show validation errors from API
- [ ] Toast notifications for non-form errors
- [ ] Empty states for all list pages
- [ ] Loading states during API calls
- [ ] Retry option on failed data loads
- [ ] Network error detection and message

---

## Error Logging (Backend)

### What to Log

| Level | What |
|-------|------|
| `error` | 500 errors, database failures, unhandled exceptions |
| `warn` | 401/403 attempts, rate limit hits, business rule violations |
| `info` | Successful loan creation, payments, login events |
| `debug` | Request/response payloads (dev only) |

### What NOT to Log

- Passwords (even hashed)
- Full JWT tokens
- Aadhaar/PAN numbers
- File contents

### Log Format

```json
{
  "level": "error",
  "message": "Database connection failed",
  "timestamp": "2026-03-24T10:30:00.000Z",
  "context": "LoanService",
  "stack": "Error: connection refused..."
}
```

Use NestJS built-in `Logger` or `winston` for structured logging.
