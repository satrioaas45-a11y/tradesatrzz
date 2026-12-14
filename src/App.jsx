import { useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import Header from '@/components/layout/Header';
import Reports from '@/pages/Reports';
import LiveChart from '@/pages/LiveChart';
import Analytics from '@/pages/Analytics';
import Playbook from '@/pages/Playbook';
import Mistakes from '@/pages/Mistakes';
import Strategies from '@/pages/Strategies';
import Journal from '@/pages/Journal';
import Calendar from '@/pages/Calendar';
import Sidebar from '@/components/layout/Sidebar';
import Dashboard from '@/pages/Dashboard';
import PlaceholderPage from '@/pages/PlaceholderPage';
import TradeDetail from '@/pages/TradeDetail';
import Trades from '@/pages/Trades';
import { navigation } from '@/config/navigation';
import Settings from '@/pages/Settings';
import Profile from '@/pages/Profile';
import { useTheme } from '@/hooks/useTheme';

const pages = navigation.flatMap((group) => group.items);

const elements = {
  '/': <Dashboard />,
  '/calendar': <Calendar />,
  '/trades': <Trades />,
  '/journal': <Journal />,
  '/strategies': <Strategies />,
  '/mistakes': <Mistakes />,
  '/playbook': <Playbook />,
  '/analytics': <Analytics />,
  '/live-chart': <LiveChart />,
  '/reports': <Reports />,
  '/profile': <Profile />,
  '/settings': <Settings />,
};
  

export default function App() {
  useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const title = pathname.startsWith('/trades/')
    ? 'Trade Detail'
    : pages.find((page) => page.path === pathname)?.label ?? 'Halaman tidak ditemukan';

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <div className="min-w-0 flex-1">
          <Header
            title={title}
            onOpenMenu={() => setMobileOpen(true)}
            onOpenProfile={() => navigate('/profile')}
          />
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="p-4 sm:p-6"
          >
            <Routes>
              {pages.map((page) => (
                <Route
                  key={page.path}
                  path={page.path}
                  element={elements[page.path] ?? <PlaceholderPage title={page.label} />}
                />
              ))}
              <Route path="/trades/:tradeId" element={<TradeDetail />} />
              <Route path="*" element={<PlaceholderPage title="Halaman tidak ditemukan" />} />
            </Routes>
          </motion.main>
        </div>
      </div>
    </MotionConfig>
  );
}