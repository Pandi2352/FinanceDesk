import { Routes, Route } from 'react-router-dom';
import UsersList from './UsersList';
import UserForm from './UserForm';
import UserDetail from './UserDetail';

export default function UsersPage() {
  return (
    <Routes>
      <Route index element={<UsersList />} />
      <Route path="new" element={<UserForm />} />
      <Route path=":id" element={<UserDetail />} />
    </Routes>
  );
}
