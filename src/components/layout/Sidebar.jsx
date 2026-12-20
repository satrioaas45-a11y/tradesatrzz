import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { navigation } from '@/config/navigation';

function NavList({ id, compact, onNavigate }) {
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto p-3">
      {navigation.map((group) => (
        <div key={group.title} className="space-y-1">
          {compact ? (
            <div className="mx-2 border-t" />
          ) : (
            <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              {group.title}
            </p>
          )}
          {group.items.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              title={label}
              aria-label={label}
              onClick={onNavigate}
              className={({ isActive }) =>
                `relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary ${
                  compact ? 'justify-center' : ''
                } ${isActive ? 'text-foreground' : 'text-muted-foreground'}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId={`${id}-active`}
                      className="absolute inset-0 rounded-lg border border-brand/40 bg-brand/15"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                  <Icon size={18} className="relative shrink-0" />
                  {!compact && <span className="relative truncate">{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 256 }}
        transition={{ duration: 0.2 }}
        className="sidebar-neon isolate sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r bg-chrome lg:flex"
      >
        <div className={`flex h-16 items-center border-b px-5 ${collapsed ? 'justify-center' : 'justify-start'}`}>
          <Logo compact={collapsed} />
        </div>
        <NavList id="desktop" compact={collapsed} />
        <div className="flex justify-center border-t p-3">
          <Button variant="outline" size="icon" onClick={onToggle} aria-label="Collapse or expand sidebar">
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        </div>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="sidebar-neon isolate relative flex h-full w-72 max-w-[85%] flex-col overflow-hidden border-r bg-chrome"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex h-16 items-center justify-between border-b px-5">
                <Logo />
                <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close menu">
                  <X />
                </Button>
              </div>
              <NavList id="mobile" onNavigate={onClose} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}