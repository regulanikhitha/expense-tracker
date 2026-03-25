document.addEventListener('DOMContentLoaded', async () => {
    // Check Auth & Set User Name
    try {
        const response = await Utils.fetchAPI('/api/auth/user');
        if (response && response.ok) {
            const data = await response.json();
            document.getElementById('user-name').innerText = data.user.username;
        }
    } catch (e) {
        console.error(e);
    }

    // Set Date
    const now = new Date();
    document.getElementById('current-date').innerText = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await Utils.fetchAPI('/api/auth/logout', { method: 'POST' });
        window.location.href = 'index.html';
    });

    // Load Summary Data
    loadSummary();
    loadRecentExpenses();
});

async function loadSummary() {
    try {
        const response = await Utils.fetchAPI('/api/reports/summary');
        if (response && response.ok) {
            const data = await response.json();
            document.getElementById('total-balance').innerText = Utils.formatCurrency(data.balance);
            document.getElementById('total-income').innerText = Utils.formatCurrency(data.totalIncome);
            document.getElementById('total-expenses').innerText = Utils.formatCurrency(data.totalExpense);
        }
    } catch (error) {
        console.error('Error loading summary:', error);
    }
}

async function loadRecentExpenses() {
    try {
        const response = await Utils.fetchAPI('/api/expenses');
        if (response && response.ok) {
            const expenses = await response.json();
            const recent = expenses.slice(0, 5); // Top 5
            const tbody = document.querySelector('#recent-expenses-table tbody');
            tbody.innerHTML = '';

            if (recent.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: #94a3b8;">No recent expenses</td></tr>';
                return;
            }

            recent.forEach(exp => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <span style="display: inline-block; padding: 0.25rem 0.5rem; background: rgba(255,255,255,0.05); border-radius: 4px; font-size: 0.85rem;">
                            ${exp.category_name}
                        </span>
                    </td>
                    <td>${exp.description || '-'}</td>
                    <td>${Utils.formatDate(exp.date)}</td>
                    <td class="text-danger">-${Utils.formatCurrency(exp.amount)}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (error) {
        console.error('Error loading expenses:', error);
    }
}
