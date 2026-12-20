import { Menu, Moon, Sun, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/store/settingsStore';

export default function Header({ title, onOpenMenu, onOpenProfile }) {
  const theme = useSettingsStore((state) => state.theme);
  const toggleTheme = useSettingsStore((state) => state.toggleTheme);

  return (
    <header className="header-dark sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-chrome/80 px-4 backdrop-blur sm:px-6">
      <Button variant="outline" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Open menu">
        <Menu />
      </Button>
      <p className="flex-1 truncate text-sm font-semibold">{title}</p>
      <Button
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {theme === 'dark' ? <Sun /> : <Moon />}
      </Button>
      <Button variant="outline" size="icon" onClick={onOpenProfile} aria-label="Open profile">
        <UserRound />
      </Button>
    </header>
  );
}