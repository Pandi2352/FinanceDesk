import { Routes, Route } from 'react-router-dom';
import BorrowersList from './BorrowersList';
import BorrowerProfile from './BorrowerProfile';
import BorrowerForm from './BorrowerForm';

export default function BorrowersPage() {
  return (
    <Routes>
      <Route index element={<BorrowersList />} />
      <Route path="new" element={<BorrowerForm mode="create" />} />
      <Route path=":id" element={<BorrowerProfile />} />
      <Route path=":id/edit" element={<BorrowerForm mode="edit" />} />
    </Routes>
  );
}
