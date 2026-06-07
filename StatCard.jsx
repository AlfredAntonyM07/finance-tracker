import React from 'react';

const StatCard = ({ title, value, icon: Icon, trend, trendType = 'neutral', glowClass = 'glow-indigo', loading = false }) => {
  return (
    <div className={`glass-panel card-hover ${glowClass} rounded-2xl p-6 flex items-center justify-between transition-all duration-300`}>
      {loading ? (
        <div className="space-y-3 w-full animate-pulse">
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3"></div>
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-md w-1/2"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3"></div>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest">{title}</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              {value}
            </div>
            {trend && (
              <span className={`block text-xs font-bold ${
                trendType === 'positive' 
                  ? 'text-emerald-500' 
                  : trendType === 'negative' 
                  ? 'text-rose-500' 
                  : 'text-slate-400'
              }`}>
                {trend}
              </span>
            )}
          </div>

          <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-2xl border border-indigo-100/30 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 shadow-inner flex items-center justify-center">
            <Icon size={24} />
          </div>
        </>
      )}
    </div>
  );
};

export default StatCard;
