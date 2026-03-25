import React, { useState, useEffect } from 'react';
import { XCircle } from 'lucide-react';
import api from '../utils/api';
import { formatCurrency } from '../utils/formatters';

const Budgets = () => {
    const [budgets, setBudgets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

    // Form state
    const [formData, setFormData] = useState({
        category_id: '',
        amount: ''
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchBudgets();
    }, [month]);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data.filter(c => c.type === 'expense'));
            if (response.data.length > 0) {
                setFormData(prev => ({ ...prev, category_id: response.data.filter(c => c.type === 'expense')[0]?.id || '' }));
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchBudgets = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/budgets?month=${month}`);
            setBudgets(response.data);
        } catch (error) {
            console.error('Error fetching budgets:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/budgets', { ...formData, month });
            setFormData(prev => ({ ...prev, amount: '' }));
            fetchBudgets();
        } catch (error) {
            console.error('Error setting budget:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Remove this budget?')) {
            try {
                await api.delete(`/budgets/${id}`);
                fetchBudgets();
            } catch (error) {
                console.error('Error deleting budget:', error);
            }
        }
    };

    const getStatusColor = (percentage) => {
        if (percentage >= 100) return 'var(--danger-color)';
        if (percentage >= 80) return 'var(--warning-color)';
        return 'var(--success-color)';
    };

    return (
        <>
            <header className="flex justify-between items-center mb-8">
                <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Budgets</h1>
                <input
                    type="month"
                    className="form-control"
                    style={{ width: 'auto' }}
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                />
            </header>

            <div className="glass-panel mb-8" style={{ padding: '1.5rem' }}>
                <h3 className="mb-4" style={{ fontSize: '1.1rem', fontWeight: 600 }}>Set Monthly Budget</h3>
                <form onSubmit={handleSubmit} className="flex gap-4 items-end" style={{ flexWrap: 'wrap' }}>
                    <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}>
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
                    <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: '150px' }}>
                        <label className="form-label">Limit Amount</label>
                        <input
                            type="number"
                            className="form-control"
                            placeholder="Amount"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary">Set Budget</button>
                </form>
            </div>

            <div className="dashboard-grid">
                {loading ? (
                    <p style={{ gridColumn: '1/-1', textAlign: 'center' }}>Loading budgets...</p>
                ) : budgets.length === 0 ? (
                    <p style={{ gridColumn: '1/-1', textAlign: 'center', color: '#94a3b8' }}>No budgets set for this month.</p>
                ) : (
                    budgets.map(b => {
                        const percentage = Math.min((b.spent / b.budget_limit) * 100, 100);
                        const statusColor = getStatusColor((b.spent / b.budget_limit) * 100);

                        return (
                            <div key={b.id} className="glass-panel stat-card">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 style={{ fontWeight: 600 }}>{b.category_name}</h3>
                                    <button
                                        onClick={() => handleDelete(b.id)}
                                        style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                                    >
                                        <XCircle size={20} />
                                    </button>
                                </div>
                                <div className="flex justify-between items-center mb-2" style={{ fontSize: '0.9rem' }}>
                                    <span>Spent: {formatCurrency(b.spent)}</span>
                                    <span>Limit: {formatCurrency(b.budget_limit)}</span>
                                </div>
                                <div className="progress-bar-container">
                                    <div
                                        className="progress-bar"
                                        style={{
                                            width: `${percentage}%`,
                                            background: statusColor
                                        }}
                                    ></div>
                                </div>
                                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: statusColor, textAlign: 'right' }}>
                                    {(b.spent / b.budget_limit) * 100 > 100 ? 'Over Budget!' : `${Math.round((b.spent / b.budget_limit) * 100)}% Used`}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </>
    );
};

export default Budgets;
