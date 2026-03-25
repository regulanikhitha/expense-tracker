const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./expense_tracker.db');

db.all("PRAGMA table_info(users)", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        const hasEmail = rows.some(r => r.name === 'email');
        console.log("Has Email Column:", hasEmail);
        console.log("Columns:", rows.map(r => r.name));
    }
});
db.close();
