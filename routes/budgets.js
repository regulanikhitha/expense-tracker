const express = require('express');
const db = require('../database');
const router = express.Router();

const isAuthenticated = (req, res, next) => {
    if (req.session.userId) next();
    else res.status(401).json({ error: 'Unauthorized' });
};

router.use(isAuthenticated);

// Get Budgets with Progress
router.get('/', (req, res) => {
    const userId = req.session.userId;
    const { month } = req.query; // YYYY-MM

    if (!month) return res.status(400).json({ error: 'Month is required' });

    const query = `
        SELECT 
            b.id, b.amount as budget_limit, b.month,
            c.name as category_name, c.id as category_id,
            COALESCE(SUM(e.amount), 0) as spent
        FROM budgets b
        JOIN categories c ON b.category_id = c.id
        LEFT JOIN expenses e ON e.category_id = b.category_id 
            AND strftime('%Y-%m', e.date) = b.month 
            AND e.user_id = b.user_id
        WHERE b.user_id = ? AND b.month = ?
        GROUP BY b.id
    `;

    db.all(query, [userId, month], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Set/Add Budget
router.post('/', (req, res) => {
    const { category_id, amount, month } = req.body;
    const userId = req.session.userId;

    // Check if budget exists
    db.get('SELECT id FROM budgets WHERE user_id = ? AND category_id = ? AND month = ?', [userId, category_id, month], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        if (row) {
            // Update existng
            db.run('UPDATE budgets SET amount = ? WHERE id = ?', [amount, row.id], function (err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Budget updated', id: row.id });
            });
        } else {
            // Insert new
            db.run('INSERT INTO budgets (user_id, category_id, amount, month) VALUES (?, ?, ?, ?)', [userId, category_id, amount, month], function (err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ id: this.lastID, message: 'Budget set' });
            });
        }
    });
});

// Delete Budget
router.delete('/:id', (req, res) => {
    const userId = req.session.userId;
    const id = req.params.id;
    db.run('DELETE FROM budgets WHERE id = ? AND user_id = ?', [id, userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Deleted' });
    });
});

module.exports = router;
