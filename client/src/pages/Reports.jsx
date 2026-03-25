import React, { useState, useEffect } from 'react';
import {
    PieChart as RePieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    AreaChart,
    Area
} from 'recharts';
import api from '../utils/api';
import { formatCurrency } from '../utils/formatters';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#64748b'];

const Reports = () => {
    const [categoryData, setCategoryData] = useState([]);
    const [trendData, setTrendData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        setLoading(true);
        try {
            const [catRes, trendRes] = await Promise.all([
                api.get('/reports/category-wise'),
                api.get('/reports/monthly')
            ]);
            setCategoryData(catRes.data);
            setTrendData(trendRes.data.sort((a, b) => a.month.localeCompare(b.month)).map(d => {
                const [year, month] = d.month.split('-');
                const date = new Date(year, month - 1);
                return {
                    ...d,
                    displayMonth: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                };
            }));
        } catch (error) {
            console.error('Error fetching report data:', error);
        } finally {
            setLoading(false);
        }
    };

    const totalExpense = categoryData.reduce((acc, curr) => acc + curr.total, 0);

    if (loading) return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Loading Reports...</div>;

    return (
        <>
            <header className="flex justify-between items-center mb-8">
                <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Financial Reports</h1>
            </header>

            <div className="dashboard-grid">
                {/* Category Breakdown */}
                <div className="glass-panel stat-card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                    <h3 className="mb-4" style={{ fontWeight: 600 }}>Expense by Category</h3>
                    <div style={{ flex: 1, minHeight: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="total"
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                                />
                                <Legend verticalAlign="bottom" height={36} />
                            </RePieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Monthly Trends */}
                <div className="glass-panel stat-card" style={{ gridColumn: 'span 2', height: '400px', display: 'flex', flexDirection: 'column' }}>
                    <h3 className="mb-4" style={{ fontWeight: 600 }}>Monthly Trends</h3>
                    <div style={{ flex: 1, minHeight: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis
                                    dataKey="displayMonth"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    tickFormatter={(value) => `$${value}`}
                                />
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{ background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                                />
                                <Legend verticalAlign="top" align="right" />
                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    stroke="#10b981"
                                    fillOpacity={1}
                                    fill="url(#colorIncome)"
                                    strokeWidth={3}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="expense"
                                    stroke="#ef4444"
                                    fillOpacity={1}
                                    fill="url(#colorExpenses)"
                                    strokeWidth={3}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '2rem' }}>
                <h3 className="mb-4" style={{ fontSize: '1.1rem', fontWeight: 600 }}>Category Breakdown Details</h3>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Total Amount</th>
                                <th>% of Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categoryData.length === 0 ? (
                                <tr><td colSpan="3" style={{ textAlign: 'center' }}>No data available</td></tr>
                            ) : (
                                categoryData.map((d, index) => {
                                    const percentage = ((d.total / totalExpense) * 100).toFixed(1);
                                    return (
                                        <tr key={index}>
                                            <td>{d.name}</td>
                                            <td>{formatCurrency(d.total)}</td>
                                            <td>
                                                <div className="flex items-center gap-4">
                                                    <span style={{ width: '50px' }}>{percentage}%</span>
                                                    <div className="progress-bar-container" style={{ width: '100px', height: '4px', marginTop: 0 }}>
                                                        <div
                                                            className="progress-bar"
                                                            style={{
                                                                width: `${percentage}%`,
                                                                background: COLORS[index % COLORS.length]
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

export default Reports;
