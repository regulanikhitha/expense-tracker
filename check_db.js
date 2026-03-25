const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./expense_tracker.db');

db.all("PRAGMA table_info(users)", (err, rows) => {
    if (err) {
        console.error(err);
    } else {
        console.log(JSON.stringify(rows, null, 2));
    }
});

db.all("SELECT * FROM users", (err, rows) => {
    if (err) console.error(err);
    else console.log("Users:", rows);
});

db.close();
