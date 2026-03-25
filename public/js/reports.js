document.addEventListener('DOMContentLoaded', () => {
    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await Utils.fetchAPI('/api/auth/logout', { method: 'POST' });
        window.location.href = 'index.html';
    });

    loadCharts();
});

async function loadCharts() {
    // 1. Category Breakdown (Pie Chart)
    const catResponse = await Utils.fetchAPI('/api/reports/category-wise');
    if (catResponse && catResponse.ok) {
        const catData = await catResponse.json();
        renderCategoryDist(catData);
    }

    // 2. Monthly Trends (Line Chart)
    const trendResponse = await Utils.fetchAPI('/api/reports/monthly');
    if (trendResponse && trendResponse.ok) {
        const trendData = await trendResponse.json();
        renderTrends(trendData);
    }
}

function renderCategoryDist(data) {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    const labels = data.map(d => d.name);
    const values = data.map(d => d.total);
    const totalExpense = values.reduce((a, b) => a + b, 0);

    // Chart
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#64748b'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8' } }
            }
        }
    });

    // Table
    const tbody = document.querySelector('#category-table tbody');
    tbody.innerHTML = '';
    data.forEach(d => {
        const percentage = ((d.total / totalExpense) * 100).toFixed(1);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${d.name}</td>
            <td>${Utils.formatCurrency(d.total)}</td>
            <td>
                <div class="flex items-center gap-4">
                    <span style="width: 50px;">${percentage}%</span>
                    <div class="progress-bar-container" style="width: 100px; height: 4px;">
                        <div class="progress-bar" style="width: ${percentage}%"></div>
                    </div>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderTrends(data) {
    const ctx = document.getElementById('trendChart').getContext('2d');

    // Sort by month just in case
    data.sort((a, b) => a.month.localeCompare(b.month));

    const labels = data.map(d => {
        const [year, month] = d.month.split('-');
        const date = new Date(year, month - 1);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    });

    const incomeData = data.map(d => d.income || 0);
    const expenseData = data.map(d => d.expense || 0);

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top', labels: { color: '#94a3b8' } }
            },
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.1)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
        }
    });
}
