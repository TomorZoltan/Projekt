require('dotenv').config();
require('express-async-errors'); // az async route-ok hibái a hibakezelőbe kerülnek
const path = require('path');
const express = require('express');
const cors = require('cors');

if (!process.env.JWT_SECRET) {
  console.error('Hiányzik a JWT_SECRET a .env fájlból (lásd .env.example).');
  process.exit(1);
}

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/szallasok', require('./routes/szallasok'));
app.use('/api/foglalasok', require('./routes/foglalasok'));

app.use('/api', (req, res) => res.status(404).json({ hiba: 'Nincs ilyen végpont.' }));

// A weboldal kiszolgálása ugyanonnan (../web), így nincs CORS-gond
app.use(express.static(path.join(__dirname, '..', 'web')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ hiba: 'Szerverhiba történt.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Szálláska fut: http://localhost:${PORT}`));
