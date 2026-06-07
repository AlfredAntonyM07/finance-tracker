import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import GoalCard from '../components/GoalCard';
import { formatRupee } from '../utils/currency';
import { 
  Plus, 
  PiggyBank, 
  X, 
  AlertCircle,
  Calendar,
  DollarSign
} from 'lucide-react';

const Savings = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [contributeModalOpen, setContributeModalOpen] = useState(false);
  
  // Active goal selection
  const [selectedGoal, setSelectedGoal] = useState(null);
  
  // Goal form states
  const [formTitle, setFormTitle] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formCurrent, setFormCurrent] = useState('');
  const [formDeadline, setFormDeadline] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Contribution form states
  const [contribAmount, setContribAmount] = useState('');
  const [contribError, setContribError] = useState('');
  const [contribSubmitting, setContribSubmitting] = useState(false);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const res = await api.get('/savings');
      setGoals(res.data.data);
    } catch (err) {
      console.error('Error fetching savings goals', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openAddModal = () => {
    setSelectedGoal(null);
    setFormTitle('');
    setFormTarget('');
    setFormCurrent('0');
    // Default deadline to 1 year from now
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    setFormDeadline(nextYear.toISOString().split('T')[0]);
    setFormError('');
    setGoalModalOpen(true);
  };

  const openEditModal = (goal) => {
    setSelectedGoal(goal);
    setFormTitle(goal.title);
    setFormTarget(goal.targetAmount);
    setFormCurrent(goal.currentAmount);
    setFormDeadline(new Date(goal.deadline).toISOString().split('T')[0]);
    setFormError('');
    setGoalModalOpen(true);
  };

  const openContributeModal = (goal) => {
    setSelectedGoal(goal);
    setContribAmount('');
    setContribError('');
    setContributeModalOpen(true);
  };

  const handleGoalSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    if (!formTitle.trim()) {
      setFormError('Please enter a goal title');
      setSubmitting(false);
      return;
    }

    if (!formTarget || parseFloat(formTarget) <= 0) {
      setFormError('Please enter a valid target amount greater than zero');
      setSubmitting(false);
      return;
    }

    if (!formDeadline) {
      setFormError('Please select a target deadline');
      setSubmitting(false);
      return;
    }

    const payload = {
      title: formTitle,
      targetAmount: parseFloat(formTarget),
      currentAmount: parseFloat(formCurrent || 0),
      deadline: formDeadline
    };

    try {
      if (selectedGoal) {
        await api.put(`/savings/${selectedGoal._id}`, payload);
      } else {
        await api.post('/savings', payload);
      }
      setGoalModalOpen(false);
      fetchGoals();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save savings goal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContributeSubmit = async (e) => {
    e.preventDefault();
    setContribError('');
    setContribSubmitting(true);

    const amount = parseFloat(contribAmount);
    if (!contribAmount || amount <= 0) {
      setContribError('Please enter a valid savings contribution');
      setContribSubmitting(false);
      return;
    }

    const newCurrent = selectedGoal.currentAmount + amount;
    if (newCurrent > selectedGoal.targetAmount) {
      setContribError(`Contribution exceeds target! You only need ${formatRupee(selectedGoal.targetAmount - selectedGoal.currentAmount)} to complete this goal.`);
      setContribSubmitting(false);
      return;
    }

    try {
      await api.put(`/savings/${selectedGoal._id}`, {
        currentAmount: newCurrent
      });
      setContributeModalOpen(false);
      fetchGoals();
    } catch (err) {
      setContribError(err.response?.data?.message || 'Failed to apply contribution');
    } finally {
      setContribSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this savings goal?')) {
      try {
        await api.delete(`/savings/${id}`);
        fetchGoals();
      } catch (err) {
        console.error('Delete goal error', err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel glow-indigo rounded-2xl">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white">Savings Goals</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Track targets for emergency funds, capital acquisitions, or vacations.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 transition-all cursor-pointer text-xs"
        >
          <Plus size={16} />
          <span>New Goal</span>
        </button>
      </div>

      {/* Goals listing */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : goals.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 font-semibold rounded-2xl">
          <PiggyBank size={48} className="mx-auto text-slate-500 dark:text-slate-600 mb-4 animate-pulse" />
          <p className="text-sm">No savings goals established.</p>
          <p className="text-xs text-slate-500 mt-1">Click "New Goal" above to configure your targets.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((g) => (
            <GoalCard
              key={g._id}
              goal={g}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onContribute={openContributeModal}
            />
          ))}
        </div>
      )}

      {/* Goal Add/Edit Modal */}
      {goalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setGoalModalOpen(false)}></div>
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/30 dark:border-slate-800/30 shadow-2xl z-10">
            <button
              onClick={() => setGoalModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              {selectedGoal ? 'Modify Savings Goal' : 'Create Savings Goal'}
            </h3>

            <form onSubmit={handleGoalSubmit} className="space-y-4">
              {formError && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl text-rose-800 dark:text-rose-300 text-xs font-semibold">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">GOAL TITLE</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="E.g., Emergency Fund, Vacation"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                  required
                />
              </div>

              {/* Target amount */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">TARGET AMOUNT (₹)</label>
                <div className="relative">
                  <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={formTarget}
                    onChange={(e) => setFormTarget(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
              </div>

              {/* Current saved */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">INITIAL FUND BALANCE (₹)</label>
                <div className="relative">
                  <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    value={formCurrent}
                    onChange={(e) => setFormCurrent(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                  />
                </div>
              </div>

              {/* Deadline */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">TARGET DEADLINE</label>
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={formDeadline}
                    onChange={(e) => setFormDeadline(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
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
                  selectedGoal ? 'Update Goal Details' : 'Initialize Goal'
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {contributeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setContributeModalOpen(false)}></div>
          
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/30 dark:border-slate-800/30 shadow-2xl z-10">
            <button
              onClick={() => setContributeModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">
              Contribute Savings
            </h3>
            <p className="text-xs text-slate-400 mb-4">Add funds directly to: <span className="font-bold text-indigo-500 dark:text-indigo-400">"{selectedGoal?.title}"</span></p>

            <form onSubmit={handleContributeSubmit} className="space-y-4">
              {contribError && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-xl text-rose-800 dark:text-rose-300 text-xs font-semibold">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{contribError}</span>
                </div>
              )}

              {/* Amount */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">SAVINGS AMOUNT (₹)</label>
                <div className="relative">
                  <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    step="0.01"
                    value={contribAmount}
                    onChange={(e) => setContribAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                    required
                    autoFocus
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={contribSubmitting}
                className="w-full py-2.5 mt-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2 text-xs"
              >
                {contribSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Apply Contribution'
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Savings;
