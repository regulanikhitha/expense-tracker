document.addEventListener('DOMContentLoaded', () => {
    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await Utils.fetchAPI('/api/auth/logout', { method: 'POST' });
        window.location.href = 'index.html';
    });

    // Initial Month Set
    const monthInput = document.getElementById('budget-month');
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    monthInput.value = currentMonth;

    loadCategories();
    loadBudgets();

    monthInput.addEventListener('change', loadBudgets);

    // Set Budget Form
    document.getElementById('budget-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const category_id = document.getElementById('category-select').value;
        const amount = document.getElementById('budget-amount').value;
        const month = monthInput.value; // YYYY-MM

        const response = await Utils.fetchAPI('/api/budgets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category_id, amount, month })
        });

        if (response && response.ok) {
            Utils.showToast('Budget set successfully');
            document.getElementById('budget-amount').value = '';
            loadBudgets();
        }
    });
});

async function loadCategories() {
    const response = await Utils.fetchAPI('/api/categories');
    if (response && response.ok) {
        const categories = await response.json();
        const expenseCategories = categories.filter(c => c.type === 'expense');
        const select = document.getElementById('category-select');

        expenseCategories.forEach(c => {
            select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
    }
}

async function loadBudgets() {
    const month = document.getElementById('budget-month').value;
    const response = await Utils.fetchAPI(`/api/budgets?month=${month}`);

    if (response && response.ok) {
        const budgets = await response.json();
        const container = document.getElementById('budgets-container');
        container.innerHTML = '';

        if (budgets.length === 0) {
            container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #94a3b8;">No budgets set for this month.</p>';
            return;
        }

        budgets.forEach(b => {
            const percentage = Math.min((b.spent / b.budget_limit) * 100, 100);
            let statusColor = 'var(--success-color)';
            if (percentage >= 80) statusColor = 'var(--warning-color)';
            if (percentage >= 100) statusColor = 'var(--danger-color)';

            const card = document.createElement('div');
            card.className = 'glass-panel stat-card';
            card.innerHTML = `
                <div class="flex justify-between items-center mb-4">
                    <h3 style="font-weight: 600;">${b.category_name}</h3>
                    <button class="delete-budget-btn" data-id="${b.id}" style="background: none; border: none; color: #94a3b8; cursor: pointer;">
                        <ion-icon name="close-circle-outline" style="font-size: 1.2rem;"></ion-icon>
                    </button>
                </div>
                <div class="flex justify-between items-center mb-2" style="font-size: 0.9rem;">
                    <span>Spent: ${Utils.formatCurrency(b.spent)}</span>
                    <span>Limit: ${Utils.formatCurrency(b.budget_limit)}</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${percentage}%; background: ${statusColor};"></div>
                </div>
                <div style="margin-top: 0.5rem; font-size: 0.8rem; color: ${statusColor}; text-align: right;">
                    ${percentage > 100 ? 'Over Budget!' : `${Math.round(percentage)}% Used`}
                </div>
            `;
            container.appendChild(card);

            // Delete Handler
            card.querySelector('.delete-budget-btn').addEventListener('click', () => deleteBudget(b.id));
        });
    }
}

async function deleteBudget(id) {
    if (confirm('Remove this budget?')) {
        const response = await Utils.fetchAPI(`/api/budgets/${id}`, { method: 'DELETE' });
        if (response && response.ok) {
            Utils.showToast('Budget removed');
            loadBudgets();
        }
    }
}
