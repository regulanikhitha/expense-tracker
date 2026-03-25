const express = require('express');
const db = require('../database');
const router = express.Router();

const isAuthenticated = (req, res, next) => {
    if (req.session.userId) next();
    else res.status(401).json({ error: 'Unauthorized' });
};

router.use(isAuthenticated);

// Get Categories
router.get('/', (req, res) => {
    const userId = req.session.userId;
    // Get default categories (user_id IS NULL) AND user custom categories
    db.all('SELECT * FROM categories WHERE user_id IS NULL OR user_id = ?', [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add Custom Category
router.post('/', (req, res) => {
    const { name, type } = req.body;
    const userId = req.session.userId;

    if (!['expense', 'income'].includes(type)) {
        return res.status(400).json({ error: 'Invalid type' });
    }

    db.run('INSERT INTO categories (name, type, user_id) VALUES (?, ?, ?)', [name, type, userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, name, type });
    });
});

// Delete Custom Category
router.delete('/:id', (req, res) => {
    const userId = req.session.userId;
    const id = req.params.id;

    // Only allow deleting user's own categories
    db.run('DELETE FROM categories WHERE id = ? AND user_id = ?', [id, userId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(403).json({ error: 'Cannot delete default categories or not found' });
        res.json({ message: 'Deleted' });
    });
});

module.exports = router;
