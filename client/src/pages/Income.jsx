import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import api from '../utils/api';
import { formatCurrency, formatDate } from '../utils/formatters';

const Income = () => {
    const [incomeData, setIncomeData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        id: '',
        amount: '',
        source: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
    });

    useEffect(() => {
        fetchIncome();
    }, []);

    const fetchIncome = async () => {
        setLoading(true);
        try {
            const response = await api.get('/income');
            setIncomeData(response.data);
        } catch (error) {
            console.error('Error fetching income:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (income = null) => {
        if (income) {
            setFormData({
                id: income.id,
                amount: income.amount,
                source: income.source,
                date: income.date,
                description: income.description || ''
            });
        } else {
            setFormData({
                id: '',
                amount: '',
                source: '',
                date: new Date().toISOString().split('T')[0],
                description: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (formData.id) {
                await api.put(`/income/${formData.id}`, formData);
            } else {
                await api.post('/income', formData);
            }
            setIsModalOpen(false);
            fetchIncome();
        } catch (error) {
            console.error('Error saving income:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this income record?')) {
            try {
                await api.delete(`/income/${id}`);
                fetchIncome();
            } catch (error) {
                console.error('Error deleting income:', error);
            }
        }
    };

    return (
        <>
            <header className="flex justify-between items-center mb-8">
                <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Income</h1>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                    <Plus size={20} />
                    Add Income
                </button>
            </header>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Source</th>
                                <th>Description</th>
                                <th>Amount</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center' }}>Loading...</td></tr>
                            ) : incomeData.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8' }}>No income records found</td></tr>
                            ) : (
                                incomeData.map(inc => (
                                    <tr key={inc.id}>
                                        <td>{formatDate(inc.date)}</td>
                                        <td>
                                            <span style={{ display: 'inline-block', padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', fontSize: '0.85rem' }}>
                                                {inc.source}
                                            </span>
                                        </td>
                                        <td>{inc.description || '-'}</td>
                                        <td className="text-success">+{formatCurrency(inc.amount)}</td>
                                        <td style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                className="text-primary"
                                                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                                onClick={() => handleOpenModal(inc)}
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                className="text-danger"
                                                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                                onClick={() => handleDelete(inc.id)}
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
                            <h2 style={{ fontSize: '1.5rem' }}>{formData.id ? 'Edit Income' : 'Add Income'}</h2>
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
                                <label className="form-label">Source</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={formData.source}
                                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                                    required
                                    placeholder="e.g. Salary, Freelance"
                                />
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

export default Income;
