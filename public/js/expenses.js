document.addEventListener('DOMContentLoaded', () => {
    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await Utils.fetchAPI('/api/auth/logout', { method: 'POST' });
        window.location.href = 'index.html';
    });

    loadCategories();
    loadExpenses();

    // Modal Handling
    const modal = document.getElementById('expense-modal');
    const openModalBtn = document.getElementById('add-expense-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const form = document.getElementById('expense-form');

    openModalBtn.addEventListener('click', () => {
        document.getElementById('modal-title').innerText = 'Add Expense';
        form.reset();
        document.getElementById('expense-id').value = '';
        document.getElementById('date').valueAsDate = new Date();
        modal.style.display = 'flex';
    });

    closeModalBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Handle Form Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = document.getElementById('expense-id').value;
        const amount = document.getElementById('amount').value;
        const category_id = document.getElementById('category').value;
        const date = document.getElementById('date').value;
        const payment_mode = document.getElementById('payment-mode').value;
        const description = document.getElementById('description').value;

        const endpoint = id ? `/api/expenses/${id}` : '/api/expenses';
        const method = id ? 'PUT' : 'POST';

        const response = await Utils.fetchAPI(endpoint, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, category_id, date, payment_mode, description })
        });

        if (response && response.ok) {
            Utils.showToast(id ? 'Expense updated' : 'Expense added');
            modal.style.display = 'none';
            loadExpenses();
        }
    });

    // Filter Form
    document.getElementById('filter-form').addEventListener('submit', (e) => {
        e.preventDefault();
        loadExpenses();
    });
});

async function loadCategories() {
    const response = await Utils.fetchAPI('/api/categories');
    if (response && response.ok) {
        const categories = await response.json();
        const expenseCategories = categories.filter(c => c.type === 'expense');

        const filterSelect = document.getElementById('filter-category');
        const formSelect = document.getElementById('category');

        expenseCategories.forEach(c => {
            filterSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
            formSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
    }
}

async function loadExpenses() {
    const category = document.getElementById('filter-category').value;
    const fromDate = document.getElementById('filter-date-from').value;
    const toDate = document.getElementById('filter-date-to').value;

    let query = '?';
    if (category) query += `category=${category}&`;
    if (fromDate) query += `fromDate=${fromDate}&`;
    if (toDate) query += `toDate=${toDate}&`;

    const response = await Utils.fetchAPI('/api/expenses' + query);
    if (response && response.ok) {
        const expenses = await response.json();
        const tbody = document.querySelector('#expenses-table tbody');
        tbody.innerHTML = '';

        if (expenses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color: #94a3b8;">No expenses found</td></tr>';
            return;
        }

        expenses.forEach(exp => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${Utils.formatDate(exp.date)}</td>
                <td><span class="category-tag">${exp.category_name}</span></td>
                <td>${exp.description || '-'}</td>
                <td>${exp.payment_mode || '-'}</td>
                <td class="text-danger">-${Utils.formatCurrency(exp.amount)}</td>
                <td>
                    <button class="btn-icon edit-btn" data-id="${exp.id}" style="background:none; border:none; color: var(--primary-color); cursor: pointer; margin-right: 0.5rem;">
                        <ion-icon name="create-outline" style="font-size: 1.2rem;"></ion-icon>
                    </button>
                    <button class="btn-icon delete-btn" data-id="${exp.id}" style="background:none; border:none; color: var(--danger-color); cursor: pointer;">
                        <ion-icon name="trash-outline" style="font-size: 1.2rem;"></ion-icon>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);

            // Edit Handler
            tr.querySelector('.edit-btn').addEventListener('click', () => openEditModal(exp));

            // Delete Handler
            tr.querySelector('.delete-btn').addEventListener('click', () => deleteExpense(exp.id));
        });
    }
}

function openEditModal(expense) {
    document.getElementById('modal-title').innerText = 'Edit Expense';
    document.getElementById('expense-id').value = expense.id;
    document.getElementById('amount').value = expense.amount;
    document.getElementById('category').value = expense.category_id;
    document.getElementById('date').value = expense.date; // Ensure format matches input date YYYY-MM-DD
    document.getElementById('payment-mode').value = expense.payment_mode;
    document.getElementById('description').value = expense.description;

    document.getElementById('expense-modal').style.display = 'flex';
}

async function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        const response = await Utils.fetchAPI(`/api/expenses/${id}`, { method: 'DELETE' });
        if (response && response.ok) {
            Utils.showToast('Expense deleted');
            loadExpenses();
        }
    }
}
