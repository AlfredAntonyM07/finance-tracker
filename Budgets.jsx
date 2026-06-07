import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { formatRupee } from '../utils/currency';
import { 
  Plus, 
  Sliders, 
  Trash2, 
  DollarSign, 
  X, 
  AlertCircle,
  Calendar,
  AlertTriangle,
  Info
} from 'lucide-react';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [formCategory, setFormCategory] = useState('Food');
  const [formLimit, setFormLimit] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Education', 'Others'];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [year, month] = selectedMonth.split('-');
      const firstDay = `${year}-${month}-01`;
      const lastDay = new Date(year, parseInt(month), 0).toISOString().split('T')[0];

      // Fetch parallel
      const [budgetsRes, expensesRes] = await Promise.all([
        api.get(`/budgets?month=${selectedMonth}`),
        api.get(`/expenses?startDate=${firstDay}&endDate=${lastDay}`)
      ]);

      setBudgets(budgetsRes.data.data);
      setExpenses(expensesRes.data.data);
    } catch (err) {
      console.error('Error fetching budget data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedMonth]);

  // Calculate actual spent per category
  const expenseByCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (!formLimit || parseFloat(formLimit) <= 0) {
      setFormError('Please enter a valid budget limit amount');
      setSubmitting(false);
      return;
    }

    const payload = {
      category: formCategory,
      limit: parseFloat(formLimit),
      month: selectedMonth
    };

    try {
      await api.post('/budgets', payload);
      setModalOpen(false);
      setFormLimit('');
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to set budget limit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this category budget cap?')) {
      try {
        await api.delete(`/budgets/${id}`);
        fetchData();
      } catch (err) {
        console.error('Remove budget error', err);
      }
    }
  };

  // Find categories that do not have a budget set yet
  const setCategories = budgets.map(b => b.category);
  const remainingCategories = categories.filter(c => !setCategories.includes(c));

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel glow-indigo rounded-2xl">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white">Monthly Budgets</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Set category-specific spending limits and monitor utilization in real time.</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200/20 dark:border-slate-700/30 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
          />
          {remainingCategories.length > 0 && (
            <button
              onClick={() => {
                setFormCategory(remainingCategories[0]);
                setFormLimit('');
                setFormError('');
                setModalOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 transition-all cursor-pointer text-xs"
            >
              <Plus size={16} />
              <span>Configure Limit</span>
            </button>
          )}
        </div>
      </div>

      {/* Budgets Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : budgets.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 font-semibold rounded-2xl">
          <Sliders size={48} className="mx-auto text-slate-500 dark:text-slate-600 mb-4 animate-pulse" />
          <p className="text-sm">No budget limits configured for {selectedMonth}.</p>
          <p className="text-xs text-slate-500 mt-1">Click "Configure Limit" above to establish budget lines.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const spent = expenseByCategory[b.category] || 0;
            const remaining = b.limit - spent;
            const isExceeded = remaining < 0;
            const percent = b.limit > 0 ? (spent / b.limit) * 100 : 0;
            
            // Progress Bar Color based on utilization
            let barColor = 'from-emerald-500 to-emerald-400';
            let textColor = 'text-emerald-500';
            if (percent > 100) {
              barColor = 'from-rose-600 to-rose-500';
              textColor = 'text-rose-500';
            } else if (percent >= 85) {
              barColor = 'from-amber-500 to-amber-400';
              textColor = 'text-amber-500';
            }

            return (
              <div 
                key={b._id} 
                className={`glass-panel card-hover rounded-2xl p-6 relative overflow-hidden transition-all duration-300 ${
                  isExceeded 
                    ? 'border-rose-300/30 dark:border-rose-950/40 glow-indigo' 
                    : 'glow-indigo'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      {b.category}
                    </span>
                    <h3 className="font-extrabold text-slate-800 dark:text-white text-base mt-2 flex items-baseline gap-1">
                      {formatRupee(spent)}
                      <span className="text-[10px] font-bold text-slate-400">spent of {formatRupee(b.limit)}</span>
                    </h3>
                  </div>
                  <button
                    onClick={() => handleDelete(b._id)}
                    className="p-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                    title="Remove Budget Limit"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Progress Meter */}
                <div className="mt-4 space-y-1">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                    <span className={textColor}>{percent.toFixed(0)}% Utilized</span>
                    <span className={isExceeded ? 'text-rose-500' : 'text-slate-400'}>
                      {isExceeded 
                        ? `Exceeded by ${formatRupee(Math.abs(remaining))}` 
                        : `${formatRupee(remaining)} remaining`}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-850/60 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className={`h-full rounded-full transition-all duration-700 bg-gradient-to-r ${barColor}`}
                      style={{ width: `${Math.min(100, percent)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Exceeded Banner */}
                {isExceeded && (
                  <div className="mt-3.5 flex items-center gap-1.5 text-[10px] font-bold text-rose-500 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/15 p-2 rounded-lg border border-rose-200/10">
                    <AlertTriangle size={13} />
                    <span>Review expenditures in this category to prevent cash drain.</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Configure Budget Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/30 dark:border-slate-800/30 shadow-2xl z-10">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              Configure Limit
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl text-rose-800 dark:text-rose-300 text-xs font-semibold">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Category */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">EXPENSE CATEGORY</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                >
                  {remainingCategories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Limit */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">MONTHLY LIMIT (₹)</label>
                <div className="relative">
                  <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={formLimit}
                    onChange={(e) => setFormLimit(e.target.value)}
                    placeholder="E.g., 500"
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
              </div>

              {/* Info text */}
              <div className="text-[10px] text-slate-400 flex items-start gap-1 p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/10">
                <Info size={14} className="indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>Setting a budget limit establishes alerts on the dashboard when spending exceeds 85% and 100% of limits.</span>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 mt-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2 text-xs"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Establish Limit'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;
