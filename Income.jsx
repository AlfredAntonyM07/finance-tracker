import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { formatRupee } from '../utils/currency';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Calendar, 
  DollarSign, 
  X, 
  AlertCircle,
  TrendingUp,
  CircleDollarSign
} from 'lucide-react';

const Income = () => {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [source, setSource] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);

  // Form states
  const [formAmount, setFormAmount] = useState('');
  const [formSource, setFormSource] = useState('Salary');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sources = ['Salary', 'Freelance', 'Business', 'Investments', 'Other'];

  const fetchIncomes = async () => {
    try {
      setLoading(true);
      let queryStr = '';
      if (source) queryStr += `&source=${source}`;
      if (startDate) queryStr += `&startDate=${startDate}`;
      if (endDate) queryStr += `&endDate=${endDate}`;

      const res = await api.get(`/income?${queryStr}`);
      setIncomes(res.data.data);
    } catch (err) {
      console.error('Error fetching incomes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, [source, startDate, endDate]);

  const openAddModal = () => {
    setEditingIncome(null);
    setFormAmount('');
    setFormSource('Salary');
    setFormDescription('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (income) => {
    setEditingIncome(income);
    setFormAmount(income.amount);
    setFormSource(income.source);
    setFormDescription(income.description);
    setFormDate(new Date(income.date).toISOString().split('T')[0]);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (!formAmount || parseFloat(formAmount) <= 0) {
      setFormError('Please enter a valid amount greater than zero');
      setSubmitting(false);
      return;
    }

    if (!formDate) {
      setFormError('Please select a date');
      setSubmitting(false);
      return;
    }

    const payload = {
      amount: parseFloat(formAmount),
      source: formSource,
      description: formDescription,
      date: formDate
    };

    try {
      if (editingIncome) {
        await api.put(`/income/${editingIncome._id}`, payload);
      } else {
        await api.post('/income', payload);
      }
      setModalOpen(false);
      fetchIncomes();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save income record');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this income entry?')) {
      try {
        await api.delete(`/income/${id}`);
        fetchIncomes();
      } catch (err) {
        console.error('Delete income error', err);
      }
    }
  };

  // Compute breakdown totals by source
  const sourceTotals = sources.reduce((acc, src) => {
    acc[src] = incomes.filter(inc => inc.source === src).reduce((sum, item) => sum + item.amount, 0);
    return acc;
  }, {});

  const grandTotal = Object.values(sourceTotals).reduce((sum, val) => sum + val, 0);

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel glow-indigo rounded-2xl">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white">Income Tracking</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Audit your inflows, salaries, investments, and side-hustles.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 transition-all cursor-pointer text-xs"
        >
          <Plus size={16} />
          <span>Add Income</span>
        </button>
      </div>

      {/* Grid of source summaries */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        {sources.map(src => {
          const val = sourceTotals[src] || 0;
          const pct = grandTotal > 0 ? (val / grandTotal) * 100 : 0;
          return (
            <div key={src} className="glass-panel p-4 rounded-xl flex flex-col justify-between">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">{src}</span>
              <div className="mt-2.5">
                <span className="block font-black text-slate-800 dark:text-white text-base">{formatRupee(val)}</span>
                <span className="text-[9px] text-indigo-500 font-bold block mt-0.5">{pct.toFixed(0)}% of total</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter toolbar */}
      <div className="glass-panel p-4 rounded-xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
            >
              <option value="">All Income Sources</option>
              {sources.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
              placeholder="Start Date"
            />
          </div>

          <div>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
              placeholder="End Date"
            />
          </div>
        </div>
      </div>

      {/* Incomes table */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Source</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent mx-auto"></div>
                  </td>
                </tr>
              ) : incomes.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400 font-semibold">
                    No income logs registered. Create one by clicking "Add Income"!
                  </td>
                </tr>
              ) : (
                incomes.map((income) => {
                  const date = new Date(income.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });

                  return (
                    <tr key={income._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-bold">{date}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
                          {income.source}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-850 dark:text-slate-100 max-w-xs truncate">{income.description || '-'}</td>
                      <td className="px-6 py-4 text-right font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        +{formatRupee(income.amount)}
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(income)}
                            className="p-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800/40 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(income._id)}
                            className="p-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/30 dark:border-slate-800/30 shadow-2xl z-10">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              {editingIncome ? 'Modify Income Entry' : 'Log New Income'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl text-rose-800 dark:text-rose-300 text-xs font-semibold">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">AMOUNT (₹)</label>
                <div className="relative">
                  <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    step="0.01"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
              </div>

              {/* Source */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">SOURCE</label>
                <select
                  value={formSource}
                  onChange={(e) => setFormSource(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                >
                  {sources.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">TRANSACTION DATE</label>
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">DESCRIPTION</label>
                <input
                  type="text"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="E.g., monthly paycheck, freelance design..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                />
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
                  editingIncome ? 'Save Changes' : 'Log Inflow'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Income;
