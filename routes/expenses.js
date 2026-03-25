const express = require('express');
const db = require('../database');
const router = express.Router();

const isAuthenticated = (req, res, next) => {
    if (req.session.userId) next();
    else res.status(401).json({ error: 'Unauthorized' });
};

router.use(isAuthenticated);

// Get Expenses
router.get('/', (req, res) => {
    const userId = req.session.userId;
    const { category, fromDate, toDate } = req.query;

    let query = 'SELECT expenses.*, categories.name as category_name FROM expenses JOIN categories ON expenses.category_id = categories.id WHERE expenses.user_id = ?';
    let params = [userId];

    if (category) {
        query += ' AND category_id = ?';
        params.push(category);
    }
    if (fromDate) {
        query += ' AND date >= ?';
        params.push(fromDate);
    }
    if (toDate) {
        query += ' AND date <= ?';
        params.push(toDate);
    }

    query += ' ORDER BY date DESC';

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add Expense
router.post('/', (req, res) => {
    const { amount, category_id, date, payment_mode, description } = req.body;
    const userId = req.session.userId;

    db.run(
        'INSERT INTO expenses (user_id, amount, category_id, date, payment_mode, description) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, amount, category_id, date, payment_mode, description],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, ...req.body });
        }
    );
});

// Delete Expense
router.delete('/:id', (req, res) => {
    const userId = req.session.userId;
    const id = req.params.id;

    db.run('DELETE FROM expenses WHERE id = ? AND user_id = ?', [id, userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
        res.json({ message: 'Deleted successfully' });
    });
});

// Edit Expense
router.put('/:id', (req, res) => {
    const { amount, category_id, date, payment_mode, description } = req.body;
    const userId = req.session.userId;
    const id = req.params.id;

    db.run(
        'UPDATE expenses SET amount = ?, category_id = ?, date = ?, payment_mode = ?, description = ? WHERE id = ? AND user_id = ?',
        [amount, category_id, date, payment_mode, description, id, userId],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
            res.json({ message: 'Updated successfully' });
        }
    );
});

module.exports = router;
