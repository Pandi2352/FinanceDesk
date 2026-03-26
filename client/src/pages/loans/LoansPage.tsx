import { Routes, Route } from 'react-router-dom';
import LoansList from './LoansList';
import LoanForm from './LoanForm';
import LoanDetails from './LoanDetails';
import LoanSimulation from './LoanSimulation';
import LoanRestructure from './LoanRestructure';
import LoanTimeline from './LoanTimeline';

export default function LoansPage() {
  return (
    <Routes>
      <Route index element={<LoansList />} />
      <Route path="new" element={<LoanForm />} />
      <Route path=":id/edit" element={<LoanForm />} />
      <Route path="simulate" element={<LoanSimulation />} />
      <Route path=":id" element={<LoanDetails />} />
      <Route path=":id/restructure" element={<LoanRestructure />} />
      <Route path=":id/timeline" element={<LoanTimeline />} />
    </Routes>
  );
}
