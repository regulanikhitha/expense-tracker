const express = require('express');
const db = require('../database');
const router = express.Router();

const isAuthenticated = (req, res, next) => {
    if (req.session.userId) next();
    else res.status(401).json({ error: 'Unauthorized' });
};

router.use(isAuthenticated);

// Get Income
router.get('/', (req, res) => {
    const userId = req.session.userId;
    db.all('SELECT * FROM income WHERE user_id = ? ORDER BY date DESC', [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add Income
router.post('/', (req, res) => {
    const { amount, source, date, description } = req.body;
    const userId = req.session.userId;

    db.run(
        'INSERT INTO income (user_id, amount, source, date, description) VALUES (?, ?, ?, ?, ?)',
        [userId, amount, source, date, description],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, ...req.body });
        }
    );
});

// Delete Income
router.delete('/:id', (req, res) => {
    const userId = req.session.userId;
    const id = req.params.id;

    db.run('DELETE FROM income WHERE id = ? AND user_id = ?', [id, userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Income not found' });
        res.json({ message: 'Deleted successfully' });
    });
});

// Edit Income
router.put('/:id', (req, res) => {
    const { amount, source, date, description } = req.body;
    const userId = req.session.userId;
    const id = req.params.id;

    db.run(
        'UPDATE income SET amount = ?, source = ?, date = ?, description = ? WHERE id = ? AND user_id = ?',
        [amount, source, date, description, id, userId],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Income not found' });
            res.json({ message: 'Updated successfully' });
        }
    );
});

module.exports = router;
