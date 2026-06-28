import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from './ThemeContext';
import { cn } from './lib/utils';
import { 
  Home, 
  LayoutDashboard, 
  UploadCloud, 
  BrainCircuit, 
  LineChart, 
  History, 
  Info, 
  Settings,
  Menu,
  X
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Layout() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isRTL = i18n.dir() === 'rtl';
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dir = i18n.dir();
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  const navItems = [
    { path: '/', label: t('nav.home'), icon: Home },
    { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: '/dataset', label: t('nav.dataset'), icon: UploadCloud },
    { path: '/training', label: t('nav.training'), icon: BrainCircuit },
    { path: '/prediction', label: t('nav.prediction'), icon: LineChart },
    { path: '/history', label: t('nav.history'), icon: History },
    { path: '/about', label: t('nav.about'), icon: Info },
    { path: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed inset-y-0 z-30 w-64 bg-card border-border transition-transform duration-300 lg:static lg:translate-x-0",
          isRTL ? "border-l right-0 translate-x-full lg:translate-x-0" : "border-r left-0 -translate-x-full lg:translate-x-0",
          sidebarOpen && "translate-x-0"
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-border">
          <span className="text-lg font-bold text-primary truncate">{t('app.title')}</span>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>
        <nav className="p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-foreground hover:bg-foreground/5",
                  isRTL ? "space-x-reverse space-x-3" : "space-x-3"
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Header */}
        <header className="flex items-center h-16 px-4 sm:px-6 border-b border-border bg-card">
          <button 
            className="p-2 mr-4 lg:hidden rounded-md text-foreground hover:bg-foreground/5"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-foreground/70 hidden sm:block">
              {i18n.language.toUpperCase()}
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
