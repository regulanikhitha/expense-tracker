import React, { useState, useEffect } from 'react';
import { Plus, Filter, Edit2, Trash2, X } from 'lucide-react';
import api from '../utils/api';
import { formatCurrency, formatDate } from '../utils/formatters';

const Expenses = () => {
    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        id: '',
        amount: '',
        category_id: '',
        date: new Date().toISOString().split('T')[0],
        payment_mode: 'Cash',
        description: ''
    });

    // Filter state
    const [filters, setFilters] = useState({
        category: '',
        fromDate: '',
        toDate: ''
    });

    useEffect(() => {
        fetchCategories();
        fetchExpenses();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data.filter(c => c.type === 'expense'));
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchExpenses = async () => {
        setLoading(true);
        try {
            let query = '?';
            if (filters.category) query += `category=${filters.category}&`;
            if (filters.fromDate) query += `fromDate=${filters.fromDate}&`;
            if (filters.toDate) query += `toDate=${filters.toDate}&`;

            const response = await api.get('/expenses' + query);
            setExpenses(response.data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (expense = null) => {
        if (expense) {
            setFormData({
                id: expense.id,
                amount: expense.amount,
                category_id: expense.category_id,
                date: expense.date,
                payment_mode: expense.payment_mode || 'Cash',
                description: expense.description || ''
            });
        } else {
            setFormData({
                id: '',
                amount: '',
                category_id: categories[0]?.id || '',
                date: new Date().toISOString().split('T')[0],
                payment_mode: 'Cash',
                description: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (formData.id) {
                await api.put(`/expenses/${formData.id}`, formData);
            } else {
                await api.post('/expenses', formData);
            }
            setIsModalOpen(false);
            fetchExpenses();
        } catch (error) {
            console.error('Error saving expense:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this expense?')) {
            try {
                await api.delete(`/expenses/${id}`);
                fetchExpenses();
            } catch (error) {
                console.error('Error deleting expense:', error);
            }
        }
    };

    return (
        <>
            <header className="flex justify-between items-center mb-8">
                <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Expenses</h1>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                    <Plus size={20} />
                    Add Expense
                </button>
            </header>

            <div className="glass-panel mb-8" style={{ padding: '1rem' }}>
                <form
                    className="flex gap-4 items-center"
                    style={{ flexWrap: 'wrap' }}
                    onSubmit={(e) => { e.preventDefault(); fetchExpenses(); }}
                >
                    <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '150px' }}>
                        <input
                            type="date"
                            className="form-control"
                            value={filters.fromDate}
                            onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '150px' }}>
                        <input
                            type="date"
                            className="form-control"
                            value={filters.toDate}
                            onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '150px' }}>
                        <select
                            className="form-control"
                            value={filters.category}
                            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                        >
                            <option value="">All Categories</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem' }}>
                        <Filter size={18} />
                        Filter
                    </button>
                </form>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Category</th>
                                <th>Description</th>
                                <th>Payment Mode</th>
                                <th>Amount</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center' }}>Loading...</td></tr>
                            ) : expenses.length === 0 ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', color: '#94a3b8' }}>No expenses found</td></tr>
                            ) : (
                                expenses.map(exp => (
                                    <tr key={exp.id}>
                                        <td>{formatDate(exp.date)}</td>
                                        <td>
                                            <span style={{ display: 'inline-block', padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', fontSize: '0.85rem' }}>
                                                {exp.category_name}
                                            </span>
                                        </td>
                                        <td>{exp.description || '-'}</td>
                                        <td>{exp.payment_mode || '-'}</td>
                                        <td className="text-danger">-{formatCurrency(exp.amount)}</td>
                                        <td style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                className="text-primary"
                                                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                                onClick={() => handleOpenModal(exp)}
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                className="text-danger"
                                                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                                onClick={() => handleDelete(exp.id)}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(5px)',
                    zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
                        <div className="flex justify-between items-center mb-4">
                            <h2 style={{ fontSize: '1.5rem' }}>{formData.id ? 'Edit Expense' : 'Add Expense'}</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Amount</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    className="form-control"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category</label>
                                <select
                                    className="form-control"
                                    value={formData.category_id}
                                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Date</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Payment Mode</label>
                                <select
                                    className="form-control"
                                    value={formData.payment_mode}
                                    onChange={(e) => setFormData({ ...formData, payment_mode: e.target.value })}
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="Card">Card</option>
                                    <option value="Online">Online</option>
                                    <option value="UPI">UPI</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-4" style={{ marginTop: '1.5rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    style={{ flex: 1 }}
                                    onClick={() => setIsModalOpen(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default Expenses;
