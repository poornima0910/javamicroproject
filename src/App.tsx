import { useState } from 'react';
import Sidebar, { type PageId } from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import Dashboard from '@/pages/Dashboard';
import Entry from '@/pages/Entry';
import VehicleExit from '@/pages/VehicleExit';
import SlotManagement from '@/pages/SlotManagement';
import ParkingHistory from '@/pages/ParkingHistory';
import Reports from '@/pages/Reports';
import Login from '@/pages/Login';
import LoadingView from '@/components/LoadingView';
import Toast, { type ToastState } from '@/components/ui/Toast';
import { useParkingData } from '@/hooks/useParkingData';
import { useAdminAuth } from '@/hooks/useAdminAuth';

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  entry: 'Vehicle Entry',
  exit: 'Vehicle Exit',
  slots: 'Parking Slot Management',
  history: 'Parking History',
  reports: 'Reports & Analytics',
};

export default function App() {
  const [page, setPage] = useState<PageId>('dashboard');
  const [toast, setToast] = useState<ToastState | null>(null);
  const { session, login, logout } = useAdminAuth();
  const { slots, tickets, loading, error, refresh } = useParkingData();

  const notify = (message: string, type: 'success' | 'error') =>
    setToast({ message, type, key: Date.now() });

  if (!session) {
    return <Login onLogin={login} />;
  }

  const pages: Record<PageId, JSX.Element> = {
    dashboard: <Dashboard slots={slots} tickets={tickets} onNavigate={setPage} />,
    entry: <Entry slots={slots} refresh={refresh} onNotify={notify} />,
    exit: <VehicleExit tickets={tickets} refresh={refresh} onNotify={notify} />,
    slots: <SlotManagement slots={slots} tickets={tickets} refresh={refresh} />,
    history: <ParkingHistory tickets={tickets} refresh={refresh} onNotify={notify} />,
    reports: <Reports slots={slots} tickets={tickets} />,
  };

  return (
    <div className="min-h-screen">
      <Sidebar page={page} onNavigate={setPage} />
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <TopBar session={session} onLogout={logout} title={PAGE_TITLES[page]} />
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              {error} — please check your connection and try again.
            </div>
          )}
          {loading ? (
            <LoadingView label="Loading parking data..." />
          ) : (
            pages[page]
          )}
        </div>
      </main>
      {toast && (
        <Toast key={toast.key} message={toast.message} type={toast.type} onDone={() => setToast(null)} />
      )}
    </div>
  );
}
