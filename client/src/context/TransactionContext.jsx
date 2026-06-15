import React, { createContext, useContext, useState, useCallback } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";

const TransactionContext = createContext(null);

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [summary,      setSummary]      = useState(null);
  const [categories,   setCategories]   = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [pagination,   setPagination]   = useState({});

  const fetchTransactions = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get("/transactions", { params });
      setTransactions(data.transactions);
      setPagination({
        total: data.total,
        totalPages: data.totalPages,
        currentPage: data.currentPage,
      });
    } catch (err) {
      toast.error("Failed to fetch transactions");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSummary = useCallback(async (month, year) => {
    try {
      const { data } = await api.get("/transactions/summary", { params: { month, year } });
      setSummary(data);
    } catch (err) {
      toast.error("Failed to fetch summary");
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get("/categories");
      setCategories(data.categories);
    } catch (err) {
      toast.error("Failed to fetch categories");
    }
  }, []);

  const addTransaction = async (transactionData) => {
    try {
      const { data } = await api.post("/transactions", transactionData);
      setTransactions((prev) => [data.transaction, ...prev]);
      toast.success("Transaction added! ✅");
      return { success: true, transaction: data.transaction };
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to add transaction";
      toast.error(msg);
      return { success: false };
    }
  };

  const updateTransaction = async (id, transactionData) => {
    try {
      const { data } = await api.put(`/transactions/${id}`, transactionData);
      setTransactions((prev) =>
        prev.map((t) => (t._id === id ? data.transaction : t))
      );
      toast.success("Transaction updated!");
      return { success: true };
    } catch (err) {
      toast.error("Failed to update transaction");
      return { success: false };
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t._id !== id));
      toast.success("Transaction deleted");
    } catch (err) {
      toast.error("Failed to delete transaction");
    }
  };

  const addCategory = async (categoryData) => {
    try {
      const { data } = await api.post("/categories", categoryData);
      setCategories((prev) => [...prev, data.category]);
      toast.success("Category created!");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create category";
      toast.error(msg);
      return { success: false };
    }
  };

  return (
    <TransactionContext.Provider value={{
      transactions, summary, categories, loading, pagination,
      fetchTransactions, fetchSummary, fetchCategories,
      addTransaction, updateTransaction, deleteTransaction, addCategory,
    }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransaction = () => {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error("useTransaction must be used within TransactionProvider");
  return ctx;
};
