import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import StatCard from '../components/StatCard';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  PiggyBank, 
  TrendingUp, 
  AlertTriangle, 
  Sparkles,
  Info,
  CalendarDays
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { formatRupee } from '../utils/currency';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    savingsProgress: 0,
    healthScore: 0
  });
  const [chartsData, setChartsData] = useState({
    trend: [],
    categories: [],
    budgets: []
  });
  const [alerts, setAlerts] = useState([]);
  const [currentMonthName, setCurrentMonthName] = useState('');

  // Define Colors for Pie Chart
  const COLORS = ['#6366F1', '#38BDF8', '#F43F5E', '#10B981', '#F59E0B', '#A855F7', '#EC4899', '#64748B'];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const monthStr = `${year}-${month}`;

        // Get readable month name
        setCurrentMonthName(now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }));

        // First day of current month
        const firstDay = `${year}-${month}-01`;
        // Last day of current month (handled by API or pass end date)
        const lastDay = new Date(year, now.getMonth() + 1, 0).toISOString().split('T')[0];

        // Fetch parallel resources
        const [expensesRes, incomeRes, budgetsRes, savingsRes] = await Promise.all([
          api.get(`/expenses?startDate=${firstDay}&endDate=${lastDay}`),
          api.get(`/income?startDate=${firstDay}&endDate=${lastDay}`),
          api.get(`/budgets?month=${monthStr}`),
          api.get('/savings')
        ]);

        const expenses = expensesRes.data.data;
        const income = incomeRes.data.data;
        const budgets = budgetsRes.data.data;
        const savingsGoals = savingsRes.data.data;

        // 1. Calculate Summary Stats
        const totalIncome = income.reduce((sum, item) => sum + item.amount, 0);
        const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
        const netBalance = totalIncome - totalExpense;

        // Savings Progress (average goal achievement percentage)
        let totalGoalTarget = 0;
        let totalGoalSaved = 0;
        savingsGoals.forEach(goal => {
          totalGoalTarget += goal.targetAmount;
          totalGoalSaved += goal.currentAmount;
        });
        const savingsProgress = totalGoalTarget > 0 ? (totalGoalSaved / totalGoalTarget) * 100 : 0;

        // 2. Compute Expense Categories for Pie Chart
        const expenseMap = {};
        expenses.forEach(item => {
          expenseMap[item.category] = (expenseMap[item.category] || 0) + item.amount;
        });
        const categoryData = Object.keys(expenseMap).map(key => ({
          name: key,
          value: expenseMap[key]
        }));

        // 3. Compute Budget Utilizations & Alerts
        const budgetData = [];
        const activeAlerts = [];
        budgets.forEach(b => {
          const spent = expenseMap[b.category] || 0;
          const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
          budgetData.push({
            category: b.category,
            limit: b.limit,
            spent: spent,
            percentage: pct
          });

          if (spent > b.limit) {
            activeAlerts.push({
              id: b._id,
              type: 'danger',
              message: `You have exceeded your budget for "${b.category}" by ${formatRupee(spent - b.limit)}!`
            });
          } else if (pct >= 85) {
            activeAlerts.push({
              id: b._id,
              type: 'warning',
              message: `Budget warning: "${b.category}" spending is at ${pct.toFixed(0)}% of limit.`
            });
          }
        });
        setAlerts(activeAlerts);

        // 4. Compute Financial Health Score
        // Formula: 
        // - Savings Rate (Net Balance / Income) * 45 points (Max score at 25% savings rate)
        // - Budget adherence (Percent of categories within limits) * 35 points
        // - Balance positivity (Positive balance = 20 points, Negative balance = 0 points)
        let savingsRatePoints = 0;
        if (totalIncome > 0) {
          const savingsRate = netBalance / totalIncome;
          if (savingsRate >= 0.25) savingsRatePoints = 45;
          else if (savingsRate > 0) savingsRatePoints = (savingsRate / 0.25) * 45;
        }
        
        let budgetAdherencePoints = 35;
        if (budgets.length > 0) {
          const overBudgetsCount = budgetData.filter(d => d.spent > d.limit).length;
          const adherencePct = (budgets.length - overBudgetsCount) / budgets.length;
          budgetAdherencePoints = adherencePct * 35;
        }

        const balancePoints = netBalance >= 0 ? 20 : 0;
        const healthScore = Math.round(savingsRatePoints + budgetAdherencePoints + balancePoints);

        setStats({
          totalIncome,
          totalExpense,
          netBalance,
          savingsProgress,
          healthScore
        });

        // 5. Generate Trend Data (Weekly curve for current month)
        // Split current month into 4 weeks
        const trendData = [
          { name: 'Week 1', income: 0, expense: 0 },
          { name: 'Week 2', income: 0, expense: 0 },
          { name: 'Week 3', income: 0, expense: 0 },
          { name: 'Week 4', income: 0, expense: 0 }
        ];

        income.forEach(item => {
          const day = new Date(item.date).getDate();
          if (day <= 7) trendData[0].income += item.amount;
          else if (day <= 14) trendData[1].income += item.amount;
          else if (day <= 21) trendData[2].income += item.amount;
          else trendData[3].income += item.amount;
        });

        expenses.forEach(item => {
          const day = new Date(item.date).getDate();
          if (day <= 7) trendData[0].expense += item.amount;
          else if (day <= 14) trendData[1].expense += item.amount;
          else if (day <= 21) trendData[2].expense += item.amount;
          else trendData[3].expense += item.amount;
        });

        setChartsData({
          trend: trendData,
          categories: categoryData,
          budgets: budgetData
        });

      } catch (err) {
        console.error('Error loading dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getHealthDescriptor = (score) => {
    if (score >= 80) return { label: 'Excellent', color: 'text-emerald-500', desc: 'Fantastic! You are saving a healthy portion of your income and keeping budgets under control.' };
    if (score >= 60) return { label: 'Good', color: 'text-sky-500', desc: 'Nice work. Your finances are stable, but try reducing shopping or entertainment expenses to save more.' };
    if (score >= 40) return { label: 'Fair', color: 'text-amber-500', desc: 'Caution. You are spending a high percentage of your income. Adjust budgets to prevent deficits.' };
    return { label: 'Critical', color: 'text-rose-500', desc: 'Warning! Expenses exceed or equal income. Establish budget caps immediately to build a savings cushion.' };
  };

  const health = getHealthDescriptor(stats.healthScore);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel glow-indigo rounded-2xl border border-slate-200/20 dark:border-slate-800/20 bg-gradient-to-r from-white/80 via-white/40 to-indigo-50/10 dark:from-slate-900/80 dark:to-indigo-950/10">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            Hey, {user?.name || 'Demo User'} <Sparkles size={20} className="text-indigo-500 animate-pulse" />
          </h2>
          <p className="text-xs text-slate-400 font-medium leading-relaxed">Here's your real-time financial health diagnostic, budgets limits, and savings projections.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800/60 border border-slate-200/20 dark:border-slate-700/30 rounded-xl text-slate-500 dark:text-slate-300 text-xs font-bold shrink-0 shadow-inner">
          <CalendarDays size={15} className="text-indigo-500" />
          <span>{currentMonthName || 'Current Month'}</span>
        </div>
      </div>

      {/* Alerts Board */}
      {alerts.length > 0 && (
        <div className="space-y-2.5">
          {alerts.map((alert) => (
            <div 
              key={alert.id} 
              className={`flex items-center gap-3 p-4 rounded-xl border text-xs font-semibold ${
                alert.type === 'danger'
                  ? 'bg-rose-50/70 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-300'
                  : 'bg-amber-50/70 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-300'
              }`}
            >
              <AlertTriangle size={16} className="shrink-0" />
              <span>{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Top statistics rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Income" 
          value={formatRupee(stats.totalIncome)}
          icon={ArrowUpRight} 
          glowClass="glow-emerald"
          loading={loading}
        />
        <StatCard 
          title="Total Expenses" 
          value={formatRupee(stats.totalExpense)}
          icon={ArrowDownLeft} 
          glowClass="glow-indigo"
          loading={loading}
        />
        <StatCard 
          title="Net Balance" 
          value={formatRupee(stats.netBalance)}
          icon={Wallet} 
          trend={stats.totalIncome > 0 ? `${((stats.netBalance / stats.totalIncome) * 100).toFixed(0)}% Savings Rate` : 'No income'}
          trendType={stats.netBalance >= 0 ? 'positive' : 'negative'}
          glowClass={stats.netBalance >= 0 ? 'glow-emerald' : 'glow-indigo'}
          loading={loading}
        />
        <StatCard 
          title="Savings Goals" 
          value={`${stats.savingsProgress.toFixed(1)}%`}
          icon={PiggyBank} 
          trend="Aggregated Target Completion"
          trendType="neutral"
          glowClass="glow-indigo"
          loading={loading}
        />
      </div>

      {/* Analytical charts & Score rows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Trend Chart */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 glow-indigo border border-slate-200/20 dark:border-slate-800/20">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800 dark:text-white text-sm tracking-wide">Income vs Expenses Trend</h3>
            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-1 rounded">Weekly Curve</span>
          </div>

          <div className="h-72">
            {loading ? (
              <div className="h-full w-full bg-slate-100 dark:bg-slate-900 rounded-xl animate-pulse"></div>
            ) : chartsData.trend.length === 0 || (stats.totalIncome === 0 && stats.totalExpense === 0) ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">No data available for this month. Try adding a transaction!</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartsData.trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '11px'
                    }} 
                  />
                  <Area type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIncome)" name="Income" />
                  <Area type="monotone" dataKey="expense" stroke="#6366F1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorExpense)" name="Expenses" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Diagnostic Score Card */}
        <div className="glass-panel rounded-2xl p-6 glow-indigo border border-slate-200/20 dark:border-slate-800/20 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-white text-sm tracking-wide flex items-center gap-1.5">
              Financial Health Diagnostic
            </h3>

            {loading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-32 bg-slate-100 dark:bg-slate-900 rounded-xl"></div>
                <div className="h-4 bg-slate-100 dark:bg-slate-900 rounded-md w-3/4"></div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Score Indicator Dial */}
                <div className="relative flex items-center justify-center py-4">
                  {/* Outer circle track */}
                  <div className="w-36 h-36 rounded-full border-8 border-slate-100 dark:border-slate-800 flex items-center justify-center">
                    <div className="text-center">
                      <span className="block text-4xl font-black text-slate-800 dark:text-white tracking-tight">{stats.healthScore}</span>
                      <span className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-0.5">SCORE</span>
                    </div>
                  </div>
                  {/* Decorative glowing background color overlay */}
                  <div className={`absolute w-32 h-32 rounded-full blur-xl opacity-20 bg-indigo-500`}></div>
                </div>

                {/* Score Details */}
                <div className="space-y-2 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-1.5">
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">STATUS:</span>
                    <span className={`text-sm font-black ${health.color}`}>{health.label}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">{health.desc}</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/40 text-[10px] text-slate-400 font-medium flex items-start gap-1.5 leading-relaxed bg-slate-50/50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100/50 dark:border-slate-800/20">
            <Info size={14} className="indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <span>This score compiles your savings rate ratio, budget adherence limits, and balance levels. Goal: maintain scores above 75.</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Expense Category Pie Chart */}
        <div className="glass-panel rounded-2xl p-6 glow-indigo border border-slate-200/20 dark:border-slate-800/20">
          <h3 className="font-bold text-slate-800 dark:text-white text-sm tracking-wide mb-6">Expenses by Category</h3>

          <div className="h-64 flex flex-col sm:flex-row items-center justify-center">
            {loading ? (
              <div className="h-full w-full bg-slate-100 dark:bg-slate-900 rounded-xl animate-pulse"></div>
            ) : chartsData.categories.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">No expenses recorded. Add transactions to see categories.</div>
            ) : (
              <>
                <div className="w-full sm:w-1/2 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartsData.categories}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {chartsData.categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                          borderRadius: '8px', 
                          border: 'none',
                          color: '#fff',
                          fontSize: '11px'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full sm:w-1/2 max-h-56 overflow-y-auto space-y-2 px-4 mt-4 sm:mt-0">
                  {chartsData.categories.map((item, index) => {
                    const percent = stats.totalExpense > 0 ? (item.value / stats.totalExpense) * 100 : 0;
                    return (
                      <div key={item.name} className="flex items-center justify-between text-xs font-bold">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                          <span className="text-slate-600 dark:text-slate-300 truncate max-w-28">{item.name}</span>
                        </div>
                        <div className="text-right text-slate-500 dark:text-slate-400">
                          <span>{formatRupee(item.value)}</span>
                          <span className="text-[10px] text-slate-400 ml-1.5">({percent.toFixed(0)}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Budget Performance Chart */}
        <div className="glass-panel rounded-2xl p-6 glow-indigo border border-slate-200/20 dark:border-slate-800/20">
          <h3 className="font-bold text-slate-800 dark:text-white text-sm tracking-wide mb-6">Budgets vs Actual Spent</h3>

          <div className="h-64">
            {loading ? (
              <div className="h-full w-full bg-slate-100 dark:bg-slate-900 rounded-xl animate-pulse"></div>
            ) : chartsData.budgets.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold text-center p-6">
                No monthly budgets established for this period.<br />
                <span className="text-[10px] text-indigo-500 font-bold block mt-2">Go to Budgets page to create limit caps.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsData.budgets} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
                  <XAxis dataKey="category" stroke="#94A3B8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={9} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                      borderRadius: '8px', 
                      border: 'none', 
                      color: '#fff', 
                      fontSize: '11px' 
                    }} 
                  />
                  <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                  <Bar dataKey="limit" fill="#6366F1" radius={[4, 4, 0, 0]} name="Budget Limit" />
                  <Bar dataKey="spent" fill="#F43F5E" radius={[4, 4, 0, 0]} name="Actual Spent" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
