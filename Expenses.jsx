import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { formatRupee } from '../utils/currency';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  FileText, 
  Calendar, 
  DollarSign, 
  X, 
  Upload,
  AlertCircle
} from 'lucide-react';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [receiptFile, setReceiptFile] = useState(null);

  // Form states
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState('Food');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // View Receipt Modal
  const [activeReceiptUrl, setActiveReceiptUrl] = useState(null);

  const categories = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Education', 'Others'];

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      let queryStr = '';
      if (search) queryStr += `&search=${search}`;
      if (category) queryStr += `&category=${category}`;
      if (startDate) queryStr += `&startDate=${startDate}`;
      if (endDate) queryStr += `&endDate=${endDate}`;

      const res = await api.get(`/expenses?${queryStr}`);
      setExpenses(res.data.data);
    } catch (err) {
      console.error('Error fetching expenses', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [category, startDate, endDate]); // Trigger fetch on select change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchExpenses();
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setStartDate('');
    setEndDate('');
    // Wait a brief tick to clear inputs
    setTimeout(() => {
      fetchExpenses();
    }, 50);
  };

  const openAddModal = () => {
    setEditingExpense(null);
    setFormAmount('');
    setFormCategory('Food');
    setFormDescription('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setReceiptFile(null);
    setReceiptPreview(null);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setFormAmount(expense.amount);
    setFormCategory(expense.category);
    setFormDescription(expense.description);
    setFormDate(new Date(expense.date).toISOString().split('T')[0]);
    setReceiptFile(null);
    setReceiptPreview(expense.receiptUrl ? expense.receiptUrl : null);
    setFormError('');
    setModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setReceiptFile(file);
      setReceiptPreview(URL.createObjectURL(file));
    }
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

    // Build FormData for multer support
    const formData = new FormData();
    formData.append('amount', formAmount);
    formData.append('category', formCategory);
    formData.append('description', formDescription);
    formData.append('date', formDate);
    if (receiptFile) {
      formData.append('receipt', receiptFile);
    }

    try {
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/expenses', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setModalOpen(false);
      fetchExpenses();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this expense?')) {
      try {
        await api.delete(`/expenses/${id}`);
        fetchExpenses();
      } catch (err) {
        console.error('Delete expense error', err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel glow-indigo rounded-2xl">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white">Expense Tracker</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Manage and audit your cash outflows. Sort by date range, text search, or category groups.</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-500/30 transition-all cursor-pointer text-xs"
        >
          <Plus size={16} />
          <span>Add Expense</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel p-5 rounded-2xl space-y-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {/* Search Box */}
          <div className="relative md:col-span-2">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search descriptions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
            >
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div className="relative">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
              placeholder="Start Date"
            />
          </div>

          {/* End Date */}
          <div className="relative">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
              placeholder="End Date"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2 shrink-0">
            <button
              type="submit"
              className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl text-xs transition-colors cursor-pointer"
              title="Clear Filters"
            >
              <X size={15} />
            </button>
          </div>
        </form>
      </div>

      {/* Expenses List */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200/40 dark:border-slate-800/40 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Receipt</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs font-medium text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent mx-auto"></div>
                  </td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 font-semibold">
                    No expense transactions found. Click "Add Expense" to get started!
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => {
                  const date = new Date(expense.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });

                  return (
                    <tr key={expense._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-bold">{date}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 uppercase tracking-wide">
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-100 max-w-xs truncate">{expense.description || '-'}</td>
                      <td className="px-6 py-4 text-right font-black text-slate-900 dark:text-white text-sm">
                        {formatRupee(expense.amount)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {expense.receiptUrl ? (
                          <button
                            onClick={() => setActiveReceiptUrl(expense.receiptUrl)}
                            className="inline-flex items-center gap-1 text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            <FileText size={14} />
                            <span>View</span>
                          </button>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEditModal(expense)}
                            className="p-1.5 rounded-lg border border-slate-200/40 dark:border-slate-800/40 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(expense._id)}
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

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}></div>
          
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/30 dark:border-slate-800/30 shadow-2xl z-10 transition-all duration-300">
            {/* Modal Close */}
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
              {editingExpense ? 'Modify Expense Record' : 'Record New Expense'}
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

              {/* Category */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">CATEGORY</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">TRANSACTION DATE</label>
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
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
                  placeholder="Grocery store, gas fill up, etc..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/60 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                />
              </div>

              {/* File Upload (Receipt) */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 tracking-wider">ATTACH RECEIPT (OPTIONAL)</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center justify-center gap-2 px-3 py-2 border border-slate-200/60 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 rounded-xl cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 transition-colors w-full">
                    <Upload size={14} />
                    <span>Choose receipt file</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                {receiptPreview && (
                  <div className="relative mt-2 w-full h-20 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/30 dark:border-slate-800 overflow-hidden flex items-center justify-center text-[10px] text-slate-400 font-semibold">
                    {receiptFile?.type?.includes('pdf') || String(receiptPreview).endsWith('.pdf') ? (
                      <span className="flex items-center gap-1"><FileText size={16} /> PDF Receipt Document</span>
                    ) : (
                      <img src={receiptPreview} alt="Receipt preview" className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptFile(null);
                        setReceiptPreview(null);
                      }}
                      className="absolute top-1 right-1 p-1 bg-slate-950/70 text-white rounded-full hover:bg-slate-900"
                    >
                      <X size={10} />
                    </button>
                  </div>
                )}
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
                  editingExpense ? 'Save Changes' : 'Record Transaction'
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* View Receipt Image Modal */}
      {activeReceiptUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setActiveReceiptUrl(null)}></div>
          <div className="relative max-w-2xl w-full bg-white dark:bg-slate-900 border border-slate-200/20 dark:border-slate-800/40 rounded-3xl p-6 shadow-2xl z-10">
            <button
              onClick={() => setActiveReceiptUrl(null)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X size={18} />
            </button>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Receipt Document Preview</h3>
            
            <div className="w-full h-[70vh] rounded-2xl overflow-y-auto bg-slate-100 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/30 flex items-center justify-center">
              {activeReceiptUrl.toLowerCase().endsWith('.pdf') ? (
                <iframe src={activeReceiptUrl} title="Receipt PDF" className="w-full h-full border-none"></iframe>
              ) : (
                <img src={activeReceiptUrl} alt="Attached Receipt Document" className="max-w-full max-h-full object-contain" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
