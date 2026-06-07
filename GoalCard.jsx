import React from 'react';
import { Target, Calendar, Edit2, Plus, Trash2 } from 'lucide-react';

const GoalCard = ({ goal, onEdit, onDelete, onContribute }) => {
  const percent = Math.min(100, Math.max(0, goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0));
  
  // Format deadline date
  const deadlineDate = new Date(goal.deadline);
  const formattedDeadline = deadlineDate.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  // Calculate days remaining
  const today = new Date();
  today.setHours(0,0,0,0);
  const diffTime = deadlineDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const isExpired = diffDays < 0;

  return (
    <div className="glass-panel card-hover glow-indigo rounded-2xl p-6 space-y-4 relative overflow-hidden transition-all duration-300">
      {/* Decorative accent top line */}
      <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${percent >= 100 ? 'from-emerald-500 to-teal-400' : 'from-indigo-600 to-sky-400'}`}></div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white tracking-wide text-base">{goal.title}</h3>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
            <Calendar size={13} />
            <span>Target: {formattedDeadline}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => onEdit(goal)} 
            className="p-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800/40 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all"
            title="Edit Goal"
          >
            <Edit2 size={13} />
          </button>
          <button 
            onClick={() => onDelete(goal._id)} 
            className="p-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
            title="Delete Goal"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Amounts Overview */}
      <div className="flex items-end justify-between">
        <div className="space-y-0.5">
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">CURRENT SAVED</span>
          <span className="text-xl font-extrabold text-slate-800 dark:text-white">₹{goal.currentAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        <div className="text-right space-y-0.5">
          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">TARGET AMOUNT</span>
          <span className="text-sm font-bold text-slate-500 dark:text-slate-400">₹{goal.targetAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className={`${percent >= 100 ? 'text-emerald-500' : 'text-indigo-500'}`}>{percent.toFixed(1)}% Completed</span>
          <span className="text-slate-400">
            {percent >= 100 
              ? 'Goal Achieved! 🎉' 
              : isExpired 
              ? 'Expired' 
              : `${diffDays} days left`}
          </span>
        </div>
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800/60 rounded-full overflow-hidden border border-slate-200/10 shadow-inner">
          <div 
            className={`h-full rounded-full transition-all duration-700 bg-gradient-to-r ${percent >= 100 ? 'from-emerald-500 to-teal-400' : 'from-indigo-600 to-sky-400'}`}
            style={{ width: `${percent}%` }}
          ></div>
        </div>
      </div>

      {/* Add Contribution Quick Button */}
      {percent < 100 && (
        <button
          onClick={() => onContribute(goal)}
          className="flex items-center justify-center gap-1.5 w-full py-2 border border-dashed border-indigo-200 dark:border-indigo-800/40 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:border-solid hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition-all duration-300 cursor-pointer"
        >
          <Plus size={14} />
          <span>Contribute Savings</span>
        </button>
      )}
    </div>
  );
};

export default GoalCard;
