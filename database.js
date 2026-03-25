const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'expense_tracker.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initializeDatabase();
    }
});

function initializeDatabase() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Categories Table
        db.run(`CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT CHECK(type IN ('expense', 'income')) NOT NULL,
            user_id INTEGER, -- NULL for default categories, set for custom ones
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`, (err) => {
            if (!err) {
                // Insert default categories if not exists
                const defaultCategories = [
                    ['Food', 'expense'],
                    ['Transport', 'expense'],
                    ['Entertainment', 'expense'],
                    ['Utilities', 'expense'],
                    ['Health', 'expense'],
                    ['Shopping', 'expense'],
                    ['Salary', 'income'],
                    ['Freelance', 'income'],
                    ['Investment', 'income']
                ];

                const stmt = db.prepare("INSERT OR IGNORE INTO categories (name, type, user_id) VALUES (?, ?, NULL)");
                // Note: INSERT OR IGNORE won't work perfectly on duplicates without a unique constraint on name/user_id tuple. 
                // For simplicity in this generated code, we check count or just insert. 
                // Better approach: Check if default categories exist.

                db.get("SELECT count(*) as count FROM categories WHERE user_id IS NULL", (err, row) => {
                    if (row.count === 0) {
                        defaultCategories.forEach(cat => {
                            stmt.run(cat[0], cat[1]);
                        });
                        stmt.finalize();
                        console.log("Default categories initialized.");
                    }
                });
            }
        });


        // Expenses Table
        db.run(`CREATE TABLE IF NOT EXISTS expenses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            category_id INTEGER NOT NULL,
            date DATE NOT NULL,
            payment_mode TEXT,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(category_id) REFERENCES categories(id)
        )`);

        // Income Table
        db.run(`CREATE TABLE IF NOT EXISTS income (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            source TEXT NOT NULL, -- Can be treated like a category name or actual source
            date DATE NOT NULL,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )`);

        // Budgets Table
        db.run(`CREATE TABLE IF NOT EXISTS budgets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            category_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            month TEXT NOT NULL, -- Format: YYYY-MM
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, category_id, month),
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(category_id) REFERENCES categories(id)
        )`);
    });
}

module.exports = db;
