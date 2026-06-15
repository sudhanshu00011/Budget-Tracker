import React, { useState } from "react";
import { useTransaction } from "../../context/TransactionContext";
import "./TransactionModal.css";

const PAYMENT_METHODS = ["cash", "card", "bank_transfer", "upi", "other"];

export default function TransactionModal({ transaction, categories, onClose, onSaved }) {
  const { addTransaction, updateTransaction } = useTransaction();
  const isEditing = Boolean(transaction);

  const [form, setForm] = useState({
    type: transaction?.type || "expense",
    amount: transaction?.amount || "",
    category: transaction?.category || "",
    description: transaction?.description || "",
    date: transaction ? transaction.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
    paymentMethod: transaction?.paymentMethod || "other",
    notes: transaction?.notes || "",
  });
  const [saving, setSaving] = useState(false);

  const filteredCategories = categories.filter((c) => c.type === form.type);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
      // Reset category if switching type and current category doesn't match
      ...(name === "type" ? { category: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = { ...form, amount: Number(form.amount) };

    const result = isEditing
      ? await updateTransaction(transaction._id, payload)
      : await addTransaction(payload);

    setSaving(false);
    if (result.success) onSaved();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEditing ? "Edit Transaction" : "Add Transaction"}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="type-toggle">
            <button
              type="button"
              className={form.type === "income" ? "active income" : ""}
              onClick={() => setForm((f) => ({ ...f, type: "income", category: "" }))}
            >
              📥 Income
            </button>
            <button
              type="button"
              className={form.type === "expense" ? "active expense" : ""}
              onClick={() => setForm((f) => ({ ...f, type: "expense", category: "" }))}
            >
              📤 Expense
            </button>
          </div>

          <label>
            Amount
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Category
            <select name="category" value={form.category} onChange={handleChange} required>
              <option value="">Select category</option>
              {filteredCategories.map((c) => (
                <option key={c._id} value={c.name}>{c.icon} {c.name}</option>
              ))}
            </select>
          </label>

          <label>
            Description
            <input
              type="text"
              name="description"
              placeholder="Optional"
              maxLength={200}
              value={form.description}
              onChange={handleChange}
            />
          </label>

          <div className="form-row">
            <label>
              Date
              <input type="date" name="date" value={form.date} onChange={handleChange} required />
            </label>

            <label>
              Payment Method
              <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange}>
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m.replace("_", " ")}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Notes
            <textarea
              name="notes"
              placeholder="Optional"
              maxLength={500}
              rows={2}
              value={form.notes}
              onChange={handleChange}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="submit-btn" disabled={saving}>
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
