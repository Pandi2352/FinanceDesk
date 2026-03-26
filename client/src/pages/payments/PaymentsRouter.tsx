import { Routes, Route } from 'react-router-dom';
import PaymentsPage from './PaymentsPage';
import RecordPayment from './RecordPayment';

export default function PaymentsRouter() {
  return (
    <Routes>
      <Route index element={<PaymentsPage />} />
      <Route path="record" element={<RecordPayment />} />
    </Routes>
  );
}
