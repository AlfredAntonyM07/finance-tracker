import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
  Menu, 
  X, 
  Wallet, 
  Sun, 
  Moon, 
  LogOut,
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  PiggyBank, 
  Sliders, 
  FileText, 
  User
} from 'lucide-react';

const Navbar = ({ pageTitle }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { logout, user } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Expenses', path: '/expenses', icon: ArrowDownLeft },
    { name: 'Income', path: '/income', icon: ArrowUpRight },
    { name: 'Budgets', path: '/budgets', icon: Sliders },
    { name: 'Savings Goals', path: '/savings', icon: PiggyBank },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Profile', path: '/profile', icon: User }
  ];

  const handleMenuClick = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <>
      <header className="md:left-64 md:right-0 fixed top-0 left-0 right-0 h-16 border-b border-slate-200/40 dark:border-slate-800/40 glass-panel bg-white/70 dark:bg-slate-900/80 z-10 transition-all duration-300">
        <div className="flex items-center justify-between h-full px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={handleMenuClick}
              className="md:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-bold text-slate-800 dark:text-white capitalize">
              {pageTitle || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Actions (Theme Switcher for Mobile/Header) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200/40 dark:border-slate-800/40 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Profile Avatar */}
            <div className="flex items-center gap-2">
              <div className="hidden sm:block text-right">
                <span className="block text-xs font-bold text-slate-800 dark:text-white">{user?.name || 'User'}</span>
                <span className="block text-[9px] text-slate-400">DEMO ACCOUNT</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-white font-bold text-xs shadow-md uppercase">
                {user?.name ? user.name.slice(0, 2) : 'US'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-30 flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={handleMenuClick}
          ></div>

          {/* Drawer Content */}
          <div className="relative w-72 max-w-xs h-full flex flex-col bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 p-6 z-40 transition-transform duration-300">
            {/* Drawer Close */}
            <button
              onClick={handleMenuClick}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={18} />
            </button>

            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-indigo-600 rounded-xl text-white">
                <Wallet size={20} />
              </div>
              <div>
                <span className="font-extrabold text-lg text-slate-800 dark:text-white bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">Antigravity</span>
                <span className="block text-[9px] text-slate-400 font-semibold tracking-wider uppercase">Finance</span>
              </div>
            </div>

            {/* Nav Menu */}
            <nav className="flex-1 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={handleMenuClick}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/80 hover:text-indigo-600 dark:hover:text-indigo-400'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Drawer Footer */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-sm uppercase">
                  {user?.name ? user.name.slice(0, 2) : 'US'}
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-800 dark:text-white">{user?.name}</span>
                  <span className="block text-[10px] text-slate-400">{user?.email}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  handleMenuClick();
                  logout();
                }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
