import React, { useEffect, useState } from "react";
import { useTransaction } from "../context/TransactionContext";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from "recharts";
import "./Analytics.css";

const COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444","#14b8a6","#ec4899","#8b5cf6","#f97316"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function Analytics() {
  const { summary, fetchSummary } = useTransaction();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year,  setYear]  = useState(now.getFullYear());

  useEffect(() => { fetchSummary(month, year); }, [month, year]);

  const trendData = React.useMemo(() => {
    if (!summary?.trendData) return [];
    const map = {};
    summary.trendData.forEach(({ _id, total }) => {
      const key = `${_id.year}-${String(_id.month).padStart(2,"0")}`;
      if (!map[key]) map[key] = { name: `${MONTHS[_id.month-1]} '${String(_id.year).slice(-2)}`, income: 0, expense: 0 };
      map[key][_id.type] = total;
    });
    return Object.values(map);
  }, [summary]);

  const expensePie = summary?.summary?.categoryBreakdown?.expense || [];
  const incomePie  = summary?.summary?.categoryBreakdown?.income  || [];

  const s = summary?.summary;

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h2>Analytics</h2>
          <p>Insights into your financial habits</p>
        </div>
        <div className="period-selectors">
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
            {MONTHS.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {[now.getFullYear()-1, now.getFullYear(), now.getFullYear()+1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Quick Stats ── */}
      <div className="quick-stats">
        {[
          { label: "Total Income",  value: `$${(s?.income  || 0).toLocaleString()}`, color: "#22c55e" },
          { label: "Total Expense", value: `$${(s?.expense || 0).toLocaleString()}`, color: "#ef4444" },
          { label: "Net Balance",   value: `$${(s?.balance || 0).toLocaleString()}`, color: "#6366f1" },
          { label: "Savings Rate",  value: s?.income ? `${Math.round((s.balance/s.income)*100)}%` : "0%", color: "#f59e0b" },
        ].map(({ label, value, color }) => (
          <div key={label} className="quick-stat" style={{ borderTopColor: color }}>
            <p className="qs-label">{label}</p>
            <p className="qs-value" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* ── Trend: Bar Chart ── */}
      <div className="chart-panel">
        <h3>Monthly Income vs Expenses</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={trendData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
            <Legend />
            <Bar dataKey="income"  name="Income"  fill="#22c55e" radius={[4,4,0,0]} />
            <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Category Breakdown ── */}
      <div className="charts-row">
        <div className="chart-panel">
          <h3>Expense by Category</h3>
          {expensePie.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={expensePie} dataKey="total" nameKey="category" cx="50%" cy="50%"
                  outerRadius={90} paddingAngle={3}>
                  {expensePie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="no-data">No expense data</div>}
        </div>

        <div className="chart-panel">
          <h3>Income by Category</h3>
          {incomePie.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={incomePie} dataKey="total" nameKey="category" cx="50%" cy="50%"
                  outerRadius={90} paddingAngle={3}>
                  {incomePie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="no-data">No income data</div>}
        </div>
      </div>

      {/* ── Trend Line ── */}
      <div className="chart-panel">
        <h3>Balance Trend</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
            <Line
              type="monotone"
              dataKey={(d) => d.income - d.expense}
              name="Balance" stroke="#6366f1" strokeWidth={2.5}
              dot={{ fill: "#6366f1", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
