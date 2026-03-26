import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import GlobalSearch from '../ui/GlobalSearch';
import { SidebarProvider, useSidebar } from '../../hooks/useSidebar';

function LayoutContent() {
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-surface">
      <GlobalSearch />
      <Sidebar />
      <div
        className={`flex flex-col min-h-screen transition-all duration-300 ${
          collapsed ? 'pl-[72px]' : 'pl-64'
        }`}
      >
        <Navbar />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default function AppLayout() {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
}
