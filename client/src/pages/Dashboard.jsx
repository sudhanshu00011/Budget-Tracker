import React, { useEffect } from "react";
import { useTransaction } from "../context/TransactionContext";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import "./Dashboard.css";

const COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444","#14b8a6","#ec4899","#8b5cf6","#f97316"];

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function Dashboard() {
  const { user } = useAuth();
  const { summary, fetchSummary, transactions, fetchTransactions, loading } = useTransaction();

  const now = new Date();

  useEffect(() => {
    fetchSummary(now.getMonth() + 1, now.getFullYear());
    fetchTransactions({ limit: 5, sort: "-date" });
  }, []);

  const trendChartData = React.useMemo(() => {
    if (!summary?.trendData) return [];
    const map = {};
    summary.trendData.forEach(({ _id, total }) => {
      const key = `${_id.year}-${_id.month}`;
      if (!map[key]) map[key] = { month: MONTH_NAMES[_id.month - 1], income: 0, expense: 0 };
      map[key][_id.type] = total;
    });
    return Object.values(map);
  }, [summary]);

  const pieData = React.useMemo(() => {
    if (!summary?.summary?.categoryBreakdown?.expense) return [];
    return summary.summary.categoryBreakdown.expense
      .sort((a, b) => b.total - a.total)
      .slice(0, 6)
      .map((c) => ({ name: c.category, value: c.total }));
  }, [summary]);

  const s = summary?.summary;

  return (
    <div className="dashboard">
      <div className="page-header">
        <h2>Good {getGreeting()}, {user?.name?.split(" ")[0]} 👋</h2>
        <p>{format(now, "MMMM yyyy")} overview</p>
      </div>

      {/* ── Summary Cards ── */}
      <div className="stat-cards">
        <div className="stat-card balance">
          <div className="stat-icon">💰</div>
          <div>
            <p className="stat-label">Balance</p>
            <p className="stat-value">${(s?.balance || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
        <div className="stat-card income">
          <div className="stat-icon">📥</div>
          <div>
            <p className="stat-label">Income</p>
            <p className="stat-value income-text">${(s?.income || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
        <div className="stat-card expense">
          <div className="stat-icon">📤</div>
          <div>
            <p className="stat-label">Expenses</p>
            <p className="stat-value expense-text">${(s?.expense || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
        <div className="stat-card savings">
          <div className="stat-icon">🎯</div>
          <div>
            <p className="stat-label">Savings Rate</p>
            <p className="stat-value">
              {s?.income ? `${Math.round((s.balance / s.income) * 100)}%` : "0%"}
            </p>
          </div>
        </div>
      </div>

      {/* ── Charts ── */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Income vs Expenses (6 months)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
              <Area type="monotone" dataKey="income"  stackId="1" stroke="#22c55e" fill="#dcfce7" name="Income" />
              <Area type="monotone" dataKey="expense" stackId="2" stroke="#ef4444" fill="#fee2e2" name="Expenses" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Expense Breakdown</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">No expenses this month</div>
          )}
        </div>
      </div>

      {/* ── Recent Transactions ── */}
      <div className="recent-section">
        <h3>Recent Transactions</h3>
        {loading ? (
          <div className="loading-spinner" />
        ) : transactions.length === 0 ? (
          <div className="no-data">No transactions yet. Add your first one!</div>
        ) : (
          <div className="recent-list">
            {transactions.map((t) => (
              <div key={t._id} className="recent-item">
                <div className="recent-left">
                  <div className={`recent-dot ${t.type}`} />
                  <div>
                    <p className="recent-desc">{t.description || t.category}</p>
                    <p className="recent-date">{format(new Date(t.date), "MMM d, yyyy")}</p>
                  </div>
                </div>
                <span className={`recent-amount ${t.type}`}>
                  {t.type === "income" ? "+" : "-"}${t.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
