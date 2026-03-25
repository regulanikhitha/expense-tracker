import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import api from '../utils/api';
import { formatCurrency, formatDate, getFullDate } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [summary, setSummary] = useState({
        balance: 0,
        totalIncome: 0,
        totalExpense: 0
    });
    const [recentExpenses, setRecentExpenses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summaryRes, expensesRes] = await Promise.all([
                    api.get('/reports/summary'),
                    api.get('/expenses')
                ]);

                setSummary(summaryRes.data);
                setRecentExpenses(expensesRes.data.slice(0, 5));
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="text-primary" style={{ textAlign: 'center', marginTop: '2rem' }}>Loading Dashboard...</div>;
    }

    return (
        <>
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.5rem' }}>Dashboard</h1>
                    <p style={{ color: '#94a3b8' }}>Welcome back, <span className="text-primary">{user?.username}</span></p>
                </div>
                <div className="glass-panel" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                    {getFullDate()}
                </div>
            </header>

            <div className="dashboard-grid">
                <div className="glass-panel stat-card">
                    <div className="flex justify-between items-center">
                        <span style={{ color: '#94a3b8' }}>Total Balance</span>
                        <div style={{ background: 'rgba(99, 102, 241, 0.2)', padding: '0.5rem', borderRadius: '0.5rem', color: 'var(--primary-color)' }}>
                            <Wallet size={20} />
                        </div>
                    </div>
                    <div className="stat-value">{formatCurrency(summary.balance)}</div>
                </div>

                <div className="glass-panel stat-card">
                    <div className="flex justify-between items-center">
                        <span style={{ color: '#94a3b8' }}>Total Income</span>
                        <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '0.5rem', borderRadius: '0.5rem', color: 'var(--success-color)' }}>
                            <TrendingUp size={20} />
                        </div>
                    </div>
                    <div className="stat-value text-success">{formatCurrency(summary.totalIncome)}</div>
                </div>

                <div className="glass-panel stat-card">
                    <div className="flex justify-between items-center">
                        <span style={{ color: '#94a3b8' }}>Total Expenses</span>
                        <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '0.5rem', borderRadius: '0.5rem', color: 'var(--danger-color)' }}>
                            <TrendingDown size={20} />
                        </div>
                    </div>
                    <div className="stat-value text-danger">{formatCurrency(summary.totalExpense)}</div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div className="flex justify-between items-center mb-4">
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Recent Expenses</h3>
                    <Link to="/expenses" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontSize: '0.9rem' }}>View All</Link>
                </div>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Description</th>
                                <th>Date</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentExpenses.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', color: '#94a3b8' }}>No recent expenses</td>
                                </tr>
                            ) : (
                                recentExpenses.map((exp) => (
                                    <tr key={exp.id}>
                                        <td>
                                            <span style={{ display: 'inline-block', padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', fontSize: '0.85rem' }}>
                                                {exp.category_name}
                                            </span>
                                        </td>
                                        <td>{exp.description || '-'}</td>
                                        <td>{formatDate(exp.date)}</td>
                                        <td className="text-danger">-{formatCurrency(exp.amount)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
