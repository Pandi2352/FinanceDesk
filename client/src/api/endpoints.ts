/**
 * FinanceDesk — Centralized API Endpoints
 * All backend routes in one place. Never hardcode URLs in components.
 */

const API = {
  // Auth
  AUTH: {
    LOGIN: 'auth/login',
    PROFILE: 'auth/profile',
  },

  // Users
  USERS: {
    LIST: 'users',
    CREATE: 'users',
    BY_ID: (id: string) => `users/${id}`,
    UPDATE: (id: string) => `users/${id}`,
    DELETE: (id: string) => `users/${id}`,
    CHANGE_PASSWORD: (id: string) => `users/${id}/password`,
    TOGGLE_STATUS: (id: string) => `users/${id}/toggle-status`,
    UPLOAD_PHOTO: (id: string) => `users/${id}/photo`,
  },

  // Borrowers
  BORROWERS: {
    LIST: 'borrowers',
    STATS: 'borrowers/stats',
    CREATE: 'borrowers',
    BY_ID: (id: string) => `borrowers/${id}`,
    UPDATE: (id: string) => `borrowers/${id}`,
    DELETE: (id: string) => `borrowers/${id}`,
    DOCUMENTS: (id: string) => `borrowers/${id}/documents`,
  },

  // Loans
  LOANS: {
    LIST: 'loans',
    STATS: 'loans/stats',
    CREATE: 'loans',
    BY_ID: (id: string) => `loans/${id}`,
    UPDATE: (id: string) => `loans/${id}`,
    DELETE: (id: string) => `loans/${id}`,
    CLOSE: (id: string) => `loans/${id}/close`,
    PAYMENTS: (id: string) => `loans/${id}/payments`,
    SCHEDULE: (id: string) => `loans/${id}/schedule`,
    TIMELINE: (id: string) => `loans/${id}/timeline`,
    RESTRUCTURE: (id: string) => `loans/${id}/restructure`,
    RESTRUCTURE_HISTORY: (id: string) => `loans/${id}/restructure-history`,
    SIMULATE: 'loans/simulate',
    COMPARE: 'loans/simulate/compare',
  },

  // Payments
  PAYMENTS: {
    LIST: 'payments',
    CREATE: 'payments',
    TODAY: 'payments/today',
    BY_ID: (id: string) => `payments/${id}`,
    RECENT: 'payments/recent',
    BY_LOAN: (loanId: string) => `payments?loanId=${loanId}`,
    BY_BORROWER: (borrowerId: string) => `payments?borrowerId=${borrowerId}`,
  },

  // Expenses
  EXPENSES: {
    LIST: 'expenses',
    CREATE: 'expenses',
    STATS: 'expenses/stats',
    BY_ID: (id: string) => `expenses/${id}`,
    UPDATE: (id: string) => `expenses/${id}`,
    DELETE: (id: string) => `expenses/${id}`,
  },
  // Dashboard
  DASHBOARD: {
    SUMMARY: 'dashboard/summary',
    RECENT_LOANS: 'dashboard/recent-loans',
    OVERDUE_LOANS: 'dashboard/overdue-loans',
    COLLECTION_CHART: 'dashboard/collection-chart',
  },

  // Reports
  REPORTS: {
    DAILY: 'reports/daily',
    MONTHLY: 'reports/monthly',
    PENDING_LOANS: 'reports/pending-loans',
    BORROWER_HISTORY: (id: string) => `reports/loan-history/${id}`,
  },

  // Calculator
  CALCULATOR: {
    CALCULATE: 'loan/calculate',
    COMPARE: 'loan/compare',
  },

  // Recovery
  RECOVERY: {
    OVERDUE: 'recovery/overdue',
    BORROWER: (id: string) => `recovery/borrower/${id}`,
    FOLLOWUP: 'recovery/followup',
    UPDATE_STATUS: (id: string) => `recovery/${id}/status`,
    FOLLOWUPS: (id: string) => `recovery/borrower/${id}/followups`,
  },

  // Collections
  COLLECTIONS: {
    TODAY: (date?: string) => `collections/today${date ? `?date=${date}` : ''}`,
    SUMMARY: (date?: string) => `collections/summary${date ? `?date=${date}` : ''}`,
  },

  // Health
  HEALTH: 'health',

  // Search
  SEARCH: (q: string) => `search?q=${q}`,
} as const;

export default API;
