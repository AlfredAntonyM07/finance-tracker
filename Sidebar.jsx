import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  PiggyBank, 
  Sliders, 
  FileText, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Wallet
} from 'lucide-react';

const Sidebar = () => {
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

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-slate-200/40 dark:border-slate-800/40 glass-panel shadow-2xl bg-white/70 dark:bg-slate-900/80 z-20 transition-all duration-300">
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-200/40 dark:border-slate-800/40">
        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/30 text-white flex items-center justify-center">
          <Wallet size={22} className="animate-pulse" />
        </div>
        <div>
          <span className="font-extrabold text-lg text-slate-800 dark:text-white tracking-wide bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent">Antigravity</span>
          <span className="block text-[10px] text-slate-400 font-medium tracking-widest uppercase">Finance</span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-500/25 glow-indigo'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100/60 dark:hover:bg-slate-800/50 hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              <Icon size={18} className={isActive ? '' : 'text-slate-400 dark:text-slate-500'} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User & Settings Panel */}
      <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/40 space-y-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all duration-300"
        >
          <span className="flex items-center gap-2">
            {isDarkMode ? <Moon size={14} /> : <Sun size={14} />}
            {isDarkMode ? 'Dark Mode' : 'Light Mode'}
          </span>
          <div className={`w-8 h-4 rounded-full p-0.5 transition-all duration-300 flex items-center ${isDarkMode ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'}`}>
            <div className="w-3 h-3 rounded-full bg-white shadow-md"></div>
          </div>
        </button>

        {/* User Card */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center border border-indigo-200 dark:border-indigo-800/40 font-bold text-indigo-600 dark:text-indigo-400 text-sm shadow-inner uppercase">
            {user?.name ? user.name.slice(0, 2) : 'US'}
          </div>
          <div className="flex-1 min-w-0">
            <span className="block text-xs font-bold text-slate-800 dark:text-white truncate">{user?.name || 'User'}</span>
            <span className="block text-[10px] text-slate-400 truncate">{user?.email || 'user@finance.com'}</span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-300"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
