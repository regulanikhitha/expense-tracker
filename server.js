const express = require('express');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session Setup
app.use(session({
    store: new SQLiteStore({ db: 'sessions.db', dir: '.' }), // Storing sessions in a separate DB file
    secret: 'your-secret-key-change-in-production', // In a real app, use environment variable
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
}));

// Route imports
const authRoutes = require('./routes/auth');
const expensesRoutes = require('./routes/expenses');
const incomeRoutes = require('./routes/income');
const budgetRoutes = require('./routes/budgets');
const categoryRoutes = require('./routes/categories');
const reportRoutes = require('./routes/reports');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reports', reportRoutes);

// Catch-all route to serve index.html for non-API requests (if needed for SPA-like behavior, though this is multi-page)
// For this structure, we rely on static files in public. 
// If a user goes to /, they get index.html (login).
// Protected pages checks will be handled in frontend + backend API guards.

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
