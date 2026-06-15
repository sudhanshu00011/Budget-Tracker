import React, { useEffect, useState } from "react";
import { useTransaction } from "../context/TransactionContext";
import { format } from "date-fns";
import TransactionModal from "../components/Transactions/TransactionModal";
import "./Transactions.css";

export default function Transactions() {
  const {
    transactions, loading, pagination,
    fetchTransactions, fetchCategories, categories, deleteTransaction,
  } = useTransaction();

  const [filters, setFilters] = useState({ type: "", category: "", page: 1 });
  const [showModal, setShowModal] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchTransactions({ ...filters, limit: 15 });
  }, [filters]);

  const handleFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: 1 }));

  const handleEdit = (tx) => { setEditingTx(tx); setShowModal(true); };
  const handleAdd  = ()    => { setEditingTx(null); setShowModal(true); };
  const handleClose = ()   => { setShowModal(false); setEditingTx(null); };
  const handleSaved = ()   => { handleClose(); fetchTransactions({ ...filters, limit: 15 }); };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this transaction?")) {
      await deleteTransaction(id);
      fetchTransactions({ ...filters, limit: 15 });
    }
  };

  return (
    <div className="transactions-page">
      <div className="tx-header">
        <div>
          <h2>Transactions</h2>
          <p>{pagination.total || 0} total records</p>
        </div>
        <button className="add-btn" onClick={handleAdd}>+ Add Transaction</button>
      </div>

      {/* ── Filters ── */}
      <div className="filters-bar">
        <select value={filters.type} onChange={(e) => handleFilter("type", e.target.value)}>
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select value={filters.category} onChange={(e) => handleFilter("category", e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>

        <input
          type="date"
          onChange={(e) => handleFilter("startDate", e.target.value)}
          title="From date"
        />
        <input
          type="date"
          onChange={(e) => handleFilter("endDate", e.target.value)}
          title="To date"
        />
      </div>

      {/* ── Table ── */}
      {loading ? (
        <div className="loading-spinner" />
      ) : transactions.length === 0 ? (
        <div className="no-data">No transactions found. Try adjusting filters or add one!</div>
      ) : (
        <>
          <div className="tx-table-wrap">
            <table className="tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t._id}>
                    <td className="tx-date">{format(new Date(t.date), "MMM d, yyyy")}</td>
                    <td className="tx-desc">{t.description || "—"}</td>
                    <td><span className="tx-category">{t.category}</span></td>
                    <td>
                      <span className={`tx-badge ${t.type}`}>
                        {t.type === "income" ? "📥" : "📤"} {t.type}
                      </span>
                    </td>
                    <td className={`tx-amount ${t.type}`}>
                      {t.type === "income" ? "+" : "-"}${t.amount.toLocaleString()}
                    </td>
                    <td className="tx-actions">
                      <button className="edit-btn" onClick={() => handleEdit(t)}>✏️</button>
                      <button className="del-btn"  onClick={() => handleDelete(t._id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              >← Prev</button>
              <span>Page {filters.page} of {pagination.totalPages}</span>
              <button
                disabled={filters.page >= pagination.totalPages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              >Next →</button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <TransactionModal
          transaction={editingTx}
          categories={categories}
          onClose={handleClose}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
