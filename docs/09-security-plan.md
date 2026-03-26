# FinanceDesk — Security Plan

## Overview

FinanceDesk handles sensitive financial and personal data. Security is critical to protect borrower information, financial records, and admin access.

---

## Authentication & Authorization

### JWT Authentication
- JWT tokens issued on login
- Token expiry: 7 days (configurable)
- Token stored in HTTP-only cookie or localStorage (with XSS protection)
- Refresh token flow for long sessions (future)

### Password Security
- Bcrypt hashing with salt rounds = 10
- Minimum password length: 8 characters
- No plain-text storage anywhere

### Route Protection
- All API routes (except `/auth/login`) require valid JWT
- NestJS `JwtAuthGuard` applied globally
- Role-based guards for future multi-admin support

---

## API Security

### Input Validation
- All DTOs validated with `class-validator`
- Reject unexpected fields (whitelist mode)
- Sanitize strings to prevent injection

### Rate Limiting
- Login endpoint: 5 attempts per minute per IP
- API routes: 100 requests per minute per user
- Use `@nestjs/throttler`

### CORS
- Restrict to frontend origin only
- No wildcard `*` in production

### Security Headers
- Helmet middleware enabled
- Headers: `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`

---

## Data Security

### Sensitive Data
- Borrower Aadhaar numbers: Store only last 4 digits in DB, full in encrypted document
- PAN numbers: Masked in API responses
- Passwords: Never returned in any API response

### File Storage
- Uploaded documents stored outside web root
- Access only via authenticated API endpoint
- File type validation (images, PDFs only)
- File size limit: 5MB
- Virus scanning (future)

### Database
- MongoDB authentication enabled
- Database user with minimal privileges
- Connection string in environment variables, not in code
- Regular backups

---

## Frontend Security

### XSS Prevention
- React auto-escapes rendered content
- No `dangerouslySetInnerHTML` usage
- Sanitize any user-generated content before display

### CSRF Protection
- Token-based API (JWT) inherently resistant to CSRF
- No cookie-based session auth

### Secure Storage
- JWT token in memory or secure storage
- No sensitive data in localStorage
- Clear auth state on logout

---

## Production Checklist

- [ ] Environment variables for all secrets
- [ ] HTTPS enforced (SSL certificate)
- [ ] Database access restricted to application server IP
- [ ] File upload directory not publicly accessible
- [ ] Error messages do not expose stack traces
- [ ] Logging does not include passwords or tokens
- [ ] CORS restricted to production domain
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Regular dependency updates (`npm audit`)
