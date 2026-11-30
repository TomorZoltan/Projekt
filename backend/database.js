const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'szallaska',
    port: 8080
});

connection.connect((err) => {
    if (err) {
        console.error('Adatbázis kapcsolódási hiba:', err);
        return;
    }

    console.log('Sikeres MySQL kapcsolat!');
});

module.exports = connection;