import { Routes, Route } from 'react-router-dom';
import OverdueDashboard from './OverdueDashboard';
import BorrowerFollowup from './BorrowerFollowup';

export default function RecoveryPage() {
  return (
    <Routes>
      <Route index element={<OverdueDashboard />} />
      <Route path=":borrowerId" element={<BorrowerFollowup />} />
    </Routes>
  );
}
