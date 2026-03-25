document.addEventListener('DOMContentLoaded', () => {
    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await Utils.fetchAPI('/api/auth/logout', { method: 'POST' });
        window.location.href = 'index.html';
    });

    loadIncome();

    // Modal Handling
    const modal = document.getElementById('income-modal');
    const openModalBtn = document.getElementById('add-income-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const form = document.getElementById('income-form');

    openModalBtn.addEventListener('click', () => {
        document.getElementById('modal-title').innerText = 'Add Income';
        form.reset();
        document.getElementById('income-id').value = '';
        document.getElementById('date').valueAsDate = new Date();
        modal.style.display = 'flex';
    });

    closeModalBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Handle Form Submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = document.getElementById('income-id').value;
        const amount = document.getElementById('amount').value;
        const source = document.getElementById('source').value;
        const date = document.getElementById('date').value;
        const description = document.getElementById('description').value;

        const endpoint = id ? `/api/income/${id}` : '/api/income';
        const method = id ? 'PUT' : 'POST';

        const response = await Utils.fetchAPI(endpoint, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, source, date, description })
        });

        if (response && response.ok) {
            Utils.showToast(id ? 'Income updated' : 'Income added');
            modal.style.display = 'none';
            loadIncome();
        }
    });
});

async function loadIncome() {
    const response = await Utils.fetchAPI('/api/income');
    if (response && response.ok) {
        const income = await response.json();
        const tbody = document.querySelector('#income-table tbody');
        tbody.innerHTML = '';

        if (income.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color: #94a3b8;">No income records found</td></tr>';
            return;
        }

        income.forEach(inc => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${Utils.formatDate(inc.date)}</td>
                <td><span class="category-tag">${inc.source}</span></td>
                <td>${inc.description || '-'}</td>
                <td class="text-success">+${Utils.formatCurrency(inc.amount)}</td>
                <td>
                    <button class="btn-icon edit-btn" data-id="${inc.id}" style="background:none; border:none; color: var(--primary-color); cursor: pointer; margin-right: 0.5rem;">
                        <ion-icon name="create-outline" style="font-size: 1.2rem;"></ion-icon>
                    </button>
                    <button class="btn-icon delete-btn" data-id="${inc.id}" style="background:none; border:none; color: var(--danger-color); cursor: pointer;">
                        <ion-icon name="trash-outline" style="font-size: 1.2rem;"></ion-icon>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);

            // Edit Handler
            tr.querySelector('.edit-btn').addEventListener('click', () => openEditModal(inc));

            // Delete Handler
            tr.querySelector('.delete-btn').addEventListener('click', () => deleteIncome(inc.id));
        });
    }
}

function openEditModal(inc) {
    document.getElementById('modal-title').innerText = 'Edit Income';
    document.getElementById('income-id').value = inc.id;
    document.getElementById('amount').value = inc.amount;
    document.getElementById('source').value = inc.source;
    document.getElementById('date').value = inc.date;
    document.getElementById('description').value = inc.description;

    document.getElementById('income-modal').style.display = 'flex';
}

async function deleteIncome(id) {
    if (confirm('Are you sure you want to delete this income record?')) {
        const response = await Utils.fetchAPI(`/api/income/${id}`, { method: 'DELETE' });
        if (response && response.ok) {
            Utils.showToast('Income record deleted');
            loadIncome();
        }
    }
}
