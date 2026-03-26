import { Routes, Route } from 'react-router-dom';
import ExpensesList from './ExpensesList';
import ExpenseForm from './ExpenseForm';

export default function ExpensesPage() {
  return (
    <Routes>
      <Route index element={<ExpensesList />} />
      <Route path="new" element={<ExpenseForm mode="create" />} />
      <Route path=":id/edit" element={<ExpenseForm mode="edit" />} />
    </Routes>
  );
}
