import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from '../components/guards/ProtectedRoute';
import GuestRoute from '../components/guards/GuestRoute';

// Auth
import LoginPage from '../pages/auth/LoginPage';

// Error Pages
import NotFoundPage from '../pages/errors/NotFoundPage';
import UnauthorizedPage from '../pages/errors/UnauthorizedPage';
import ServerErrorPage from '../pages/errors/ServerErrorPage';

// App Pages
import DashboardPage from '../pages/dashboard/DashboardPage';
import BorrowersPage from '../pages/borrowers/BorrowersPage';
import LoansPage from '../pages/loans/LoansPage';
import PaymentsRouter from '../pages/payments/PaymentsRouter';
import ExpensesPage from '../pages/expenses/ExpensesPage';
import ReportsPage from '../pages/reports/ReportsPage';
import ProfilePage from '../pages/profile/ProfilePage';
import CalculatorPage from '../pages/calculator/CalculatorPage';
import UsersPage from '../pages/users/UsersPage';
import CollectionsPage from '../pages/collections/CollectionsPage';
import IntelligencePage from '../pages/intelligence/IntelligencePage';
import RecoveryPage from '../pages/recovery/RecoveryPage';

export const router = createBrowserRouter([
  // Guest routes (redirect to dashboard if logged in)
  {
    path: '/login',
    element: <GuestRoute><LoginPage /></GuestRoute>,
  },

  // Error routes
  { path: '/unauthorized', element: <UnauthorizedPage /> },
  { path: '/server-error', element: <ServerErrorPage /> },

  // Protected app routes
  {
    path: '/',
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'borrowers/*', element: <BorrowersPage /> },
      { path: 'loans/*', element: <LoansPage /> },
      { path: 'payments/*', element: <PaymentsRouter /> },
      { path: 'expenses/*', element: <ExpensesPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'calculator', element: <CalculatorPage /> },
      { path: 'users/*', element: <UsersPage /> },
      { path: 'collections', element: <CollectionsPage /> },
      { path: 'intelligence', element: <IntelligencePage /> },
      { path: 'recovery/*', element: <RecoveryPage /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },

  // 404 — catch all
  { path: '*', element: <NotFoundPage /> },
]);
