# Personal Expense Tracker

A full-featured personal expense tracker application with budget management, analytics, and beautiful visualizations.

## 🌟 Features

### Core Functionality
- **User Authentication**: Secure registration and login with bcrypt password hashing
- **Expense Management**: Add, edit, delete, and view all your expenses
- **Income Tracking**: Record and manage income from multiple sourcesm star
- **Budget Tracking**: Set monthly budgets by category with real-time alerts
- **Categories**: Predefined categories with ability to add custom ones
- **Search & Filters**: Filter expenses by category, date range, and amount

### Analytics & Reports
- **Dashboard Overview**: Quick summary of income, expenses, and balance
- **Visual Analytics**: Interactive charts (pie, bar, line) using Chart.js
- **Category Breakdown**: Detailed spending analysis by category
- **Monthly Trends**: Track financial patterns over time
- **Budget Alerts**: Automatic warnings when approaching spending limits

### Security Features
- Session-based authentication
- Bcrypt password hashing with salt
- SQL injection prevention with parameterized queries
- Input validation on both client and server side

## 🛠️ Technology Stack

- **Backend**: Node.js + Express.js
- **Database**: SQLite (serverless, no external database required)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Charts**: Chart.js
- **Security**: bcrypt, express-session

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## 🚀 Installation & Setup

1. **Navigate to the project directory**:
   ```bash
   cd "C:\Users\hp\OneDrive\Desktop\EXPENSE TRACKER"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Open your browser**:
   Navigate to `http://localhost:3000`

## 📖 Usage Guide

### First Time Setup
1. Register a new account with username, email, and password
2. Login with your credentials
3. You'll be redirected to the dashboard

### Adding Expenses
- Click "+ Add Expense" on the dashboard or navigate to Expenses page
- Fill in amount, category, date, payment mode, and optional description
- Click "Save" to record the expense

### Adding Income
- Click "+ Add Income" on the dashboard or navigate to Income page
- Enter amount, source, date, and optional description
- Click "Save" to record income

### Setting Budgets
- Navigate to Budgets page
- Click "+ Set Budget"
- Choose category, set limit amount, and select month/year
- Monitor budget usage with visual progress bars
- Receive alerts when spending approaches or exceeds limits

### Viewing Reports
- Navigate to Reports page
- Select date range and click "Generate Reports"
- View interactive charts showing:
  - Category-wise expense breakdown (Pie chart)
  - Income vs Expense comparison (Bar chart)
  - Monthly trends (Line chart)
  - Detailed category statistics table

## 📊 Database Schema

The application uses SQLite with the following tables:

- **users**: User accounts and credentials
- **expenses**: All expense transactions
- **income**: Income records
- **budgets**: Budget limits by category and month
- **categories**: Expense and income categories (predefined + custom)

## 🎨 Design Features

- **Modern Dark Mode**: Beautiful dark theme with vibrant accents
- **Glassmorphism**: Frosted glass effect cards with backdrop blur
- **Smooth Animations**: Transitions and hover effects throughout
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Interactive Charts**: Real-time data visualization with Chart.js

## 🔒 Security Notes

- Passwords are hashed using bcrypt before storage
- Sessions are managed securely with express-session
- SQL injection protection via parameterized queries
- Client and server-side input validation
- **Default Session Secret**: Change the session secret in `server.js` for production use

## 📁 Project Structure

```
EXPENSE TRACKER/
├── server.js                 # Main Express server
├── database.js              # SQLite database setup
├── package.json             # Dependencies
├── routes/                  # API routes
│   ├── auth.js             # Authentication endpoints
│   ├── expenses.js         # Expense management
│   ├── income.js           # Income management
│   ├── budgets.js          # Budget tracking
│   ├── categories.js       # Category management
│   └── reports.js          # Analytics & reports
└── public/                  # Frontend files
    ├── index.html          # Login/Register page
    ├── dashboard.html      # Main dashboard
    ├── expenses.html       # Expense management
    ├── income.html         # Income management
    ├── budgets.html        # Budget tracking
    ├── reports.html        # Reports & analytics
    ├── css/
    │   └── style.css       # Complete CSS design system
    └── js/
        ├── utils.js        # Utility functions
        ├── auth.js         # Authentication logic
        ├── dashboard.js    # Dashboard functionality
        ├── expenses.js     # Expense management
        ├── income.js       # Income management
        ├── budgets.js      # Budget tracking
        └── reports.js      # Charts & analytics
```

## 🔮 Future Enhancements

- Cloud synchronization across devices
- Export reports to PDF/Excel
- Mobile notifications for budget alerts
- AI-based expense prediction
- Multi-currency support
- Receipt image upload
- Recurring transactions
- Split expenses with others
- Data backup and restore

## 📝 License

MIT License - Feel free to use this project for personal or educational purposes.

## 🤝 Contributing

This is an educational project. Feel free to fork and modify as needed!

## 💡 Tips

- Set realistic budgets to track spending effectively
- Regularly review reports to identify spending patterns
- Use custom categories for more detailed tracking
- Update expenses daily for accurate insights

## 🐛 Troubleshooting

**Port 3000 already in use:**
- Close other applications using port 3000
- Or change the PORT in `server.js`

**Database errors:**
- Delete `expense_tracker.db` and restart the server
- It will automatically recreate the database

**Session expires too quickly:**
- Adjust `maxAge` in session configuration in `server.js`

---

**Built with ❤️ for better financial management**
