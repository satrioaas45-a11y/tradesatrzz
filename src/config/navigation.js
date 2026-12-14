import {
  LayoutDashboard, CalendarDays, ArrowLeftRight, ChartColumn, FileText,
  NotebookPen, Target, TriangleAlert, BookOpen,
  ChartCandlestick, CirclePlay, Goal, Upload, Settings, UserRound,
} from 'lucide-react';

export const navigation = [
  {
    title: 'Main',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/calendar', label: 'Calendar', icon: CalendarDays },
      { path: '/trades', label: 'Trades', icon: ArrowLeftRight },
      { path: '/analytics', label: 'Analytics', icon: ChartColumn },
      { path: '/reports', label: 'Reports', icon: FileText },
    ],
  },
  {
    title: 'Journal',
    items: [
      { path: '/journal', label: 'Trading Journal', icon: NotebookPen },
      { path: '/strategies', label: 'Strategies', icon: Target },
      { path: '/mistakes', label: 'Mistakes', icon: TriangleAlert },
      { path: '/playbook', label: 'Playbook', icon: BookOpen },
    ],
  },
  {
    title: 'Tools',
    items: [
      { path: '/live-chart', label: 'Live Chart', icon: ChartCandlestick },
    ],
  },
  {
    title: 'Settings',
    items: [
      { path: '/settings', label: 'Settings', icon: Settings },
      { path: '/profile', label: 'Profile', icon: UserRound },
    ],
  },
];