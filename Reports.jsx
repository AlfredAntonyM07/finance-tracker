import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { formatRupee } from '../utils/currency';
import { 
  FileText, 
  Download, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet,
  Calendar,
  AlertCircle
} from 'lucide-react';

const Reports = () => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [reportSummary, setReportSummary] = useState({
    income: 0,
    expenses: 0,
    balance: 0,
    budgetUtilization: 0,
    budgetsCount: 0
  });

  const fetchReportSummary = async () => {
    try {
      setLoading(true);
      const [year, month] = selectedMonth.split('-');
      const firstDay = `${year}-${month}-01`;
      const lastDay = new Date(year, parseInt(month), 0).toISOString().split('T')[0];

      // Fetch incomes, expenses, budgets for selected month
      const [incomeRes, expensesRes, budgetsRes] = await Promise.all([
        api.get(`/income?startDate=${firstDay}&endDate=${lastDay}`),
        api.get(`/expenses?startDate=${firstDay}&endDate=${lastDay}`),
        api.get(`/budgets?month=${selectedMonth}`)
      ]);

      const incomeVal = incomeRes.data.data.reduce((sum, item) => sum + item.amount, 0);
      const expensesVal = expensesRes.data.data.reduce((sum, item) => sum + item.amount, 0);
      const budgets = budgetsRes.data.data;

      // Calculate average budget utilization
      let totalBudgetLimit = 0;
      let totalBudgetSpent = 0;
      
      // Categorized expense summary
      const expenseByCategory = expensesRes.data.data.reduce((acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + item.amount;
        return acc;
      }, {});

      budgets.forEach(b => {
        totalBudgetLimit += b.limit;
        totalBudgetSpent += expenseByCategory[b.category] || 0;
      });

      const utilization = totalBudgetLimit > 0 ? (totalBudgetSpent / totalBudgetLimit) * 100 : 0;

      setReportSummary({
        income: incomeVal,
        expenses: expensesVal,
        balance: incomeVal - expensesVal,
        budgetUtilization: utilization,
        budgetsCount: budgets.length
      });
    } catch (err) {
      console.error('Error fetching report summaries', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportSummary();
  }, [selectedMonth]);

  const handleDownloadPdf = async () => {
    try {
      setDownloadingPdf(true);
      // Request PDF as arraybuffer/blob
      const res = await api.get(`/reports/pdf?month=${selectedMonth}`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Financial_Report_${selectedMonth}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.error('PDF report download error', err);
      alert('Failed to generate and download PDF report. Please try again.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      setExportingCsv(true);
      const [year, month] = selectedMonth.split('-');
      const firstDay = `${year}-${month}-01`;
      const lastDay = new Date(year, parseInt(month), 0).toISOString().split('T')[0];

      // Fetch transactions
      const [incomeRes, expensesRes] = await Promise.all([
        api.get(`/income?startDate=${firstDay}&endDate=${lastDay}`),
        api.get(`/expenses?startDate=${firstDay}&endDate=${lastDay}`)
      ]);

      const incomes = incomeRes.data.data;
      const expenses = expensesRes.data.data;

      // Combine transactions and map fields
      const transactions = [
        ...incomes.map(item => ({
          Date: new Date(item.date).toISOString().split('T')[0],
          Type: 'Income',
          Category: item.source,
          Description: item.description || '',
          Amount: item.amount
        })),
        ...expenses.map(item => ({
          Date: new Date(item.date).toISOString().split('T')[0],
          Type: 'Expense',
          Category: item.category,
          Description: item.description || '',
          Amount: item.amount
        }))
      ];

      // Sort by date newest first
      transactions.sort((a, b) => new Date(b.Date) - new Date(a.Date));

      if (transactions.length === 0) {
        alert('No transactions to export for the selected month.');
        setExportingCsv(false);
        return;
      }

      // Convert JSON array to CSV format
      const csvHeaders = ['Date', 'Type', 'Category', 'Description', 'Amount'];
      const csvRows = [csvHeaders.join(',')];

      transactions.forEach(row => {
        const values = csvHeaders.map(header => {
          const val = row[header];
          // Escape quotes and commas in strings
          if (typeof val === 'string') {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        });
        csvRows.push(values.join(','));
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transactions_export_${selectedMonth}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);

    } catch (err) {
      console.error('CSV export failed', err);
    } finally {
      setExportingCsv(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel glow-indigo rounded-2xl">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white">Financial Statement Exports</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Compile comprehensive monthly invoices, export spreadsheet data, or audit balances.</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200/20 dark:border-slate-700/30 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none"
          />
        </div>
      </div>

      {/* Report Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Income Card */}
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between glow-indigo">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-extrabold tracking-wider uppercase block">MONTHLY INCOME</span>
            <span className="text-xl font-black text-slate-800 dark:text-white">
              {loading ? '...' : formatRupee(reportSummary.income)}
            </span>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <ArrowUpRight size={20} />
          </div>
        </div>

        {/* Expense Card */}
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between glow-indigo">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-extrabold tracking-wider uppercase block">MONTHLY EXPENSE</span>
            <span className="text-xl font-black text-slate-800 dark:text-white">
              {loading ? '...' : formatRupee(reportSummary.expenses)}
            </span>
          </div>
          <div className="p-3 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-xl">
            <ArrowDownLeft size={20} />
          </div>
        </div>

        {/* Balance Card */}
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between glow-indigo">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 font-extrabold tracking-wider uppercase block">NET BALANCE</span>
            <span className={`text-xl font-black ${reportSummary.balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {loading ? '...' : formatRupee(reportSummary.balance)}
            </span>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <Wallet size={20} />
          </div>
        </div>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* PDF statement generation */}
        <div className="glass-panel rounded-2xl p-6 glow-indigo border border-slate-200/20 dark:border-slate-800/20 space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-2xl w-fit">
              <FileText size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">PDF Financial Statement</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              Compiles a complete ledger invoice containing your monthly income totals, detailed category breakdowns, budget utilization levels, and active savings progress. Designed for printing or formal reporting.
            </p>
          </div>

          <button
            onClick={handleDownloadPdf}
            disabled={downloadingPdf || loading}
            className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl shadow-lg transition-colors cursor-pointer text-xs"
          >
            {downloadingPdf ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Compiling document...</span>
              </>
            ) : (
              <>
                <Download size={15} />
                <span>Download PDF Statement</span>
              </>
            )}
          </button>
        </div>

        {/* CSV export */}
        <div className="glass-panel rounded-2xl p-6 glow-indigo border border-slate-200/20 dark:border-slate-800/20 space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-2xl w-fit">
              <Download size={24} />
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Export to CSV/Excel Spreadsheet</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-semibold">
              Extracts raw transaction registers (all income and expenses logged for this month) as a standard comma-separated values (.csv) spreadsheet file. Perfect for import into Excel, Google Sheets, or ledger bookkeeping tools.
            </p>
          </div>

          <button
            onClick={handleExportCsv}
            disabled={exportingCsv || loading}
            className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold rounded-xl shadow-lg transition-colors cursor-pointer text-xs"
          >
            {exportingCsv ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download size={15} />
                <span>Export Spreadsheet (CSV)</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Reports;
