const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Jelszótalálgatás ellen: 15 percenként max. 20 próbálkozás IP-nként
const korlat = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { hiba: 'Túl sok próbálkozás, próbáld újra később.' }
});

function tokenKeszit(felhasznalo) {
  return jwt.sign(
    { felhasznaloID: felhasznalo.felhasznaloID, nev: felhasznalo.nev },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// POST /api/auth/register  { nev, jelszo, email?, telefonszam? }
router.post('/register', korlat, async (req, res) => {
  const nev = String(req.body.nev || '').trim();
  const jelszo = String(req.body.jelszo || '');
  const email = req.body.email ? String(req.body.email).trim() : null;
  const telefonszam = req.body.telefonszam ? String(req.body.telefonszam).trim() : null;

  if (nev.length < 3 || nev.length > 50) {
    return res.status(400).json({ hiba: 'A név 3 és 50 karakter között legyen.' });
  }
  if (jelszo.length < 6 || jelszo.length > 100) {
    return res.status(400).json({ hiba: 'A jelszó legalább 6 karakter legyen.' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ hiba: 'Érvénytelen e-mail cím.' });
  }

  try {
    const hash = await bcrypt.hash(jelszo, 10);
    const [eredmeny] = await db.query(
      'INSERT INTO Felhasznalo (nev, email, telefonszam, jelszo) VALUES (?, ?, ?, ?)',
      [nev, email, telefonszam, hash]
    );
    const felhasznalo = { felhasznaloID: eredmeny.insertId, nev };
    res.status(201).json({ token: tokenKeszit(felhasznalo), felhasznalo });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ hiba: 'Ez a név vagy e-mail cím már foglalt.' });
    }
    throw err;
  }
});

// POST /api/auth/login  { nev, jelszo }
router.post('/login', korlat, async (req, res) => {
  const nev = String(req.body.nev || '').trim();
  const jelszo = String(req.body.jelszo || '');

  const [sorok] = await db.query(
    'SELECT felhasznaloID, nev, jelszo FROM Felhasznalo WHERE nev = ?',
    [nev]
  );
  const felhasznalo = sorok[0];

  // Ugyanaz a hibaüzenet rossz névre és rossz jelszóra is
  if (!felhasznalo || !(await bcrypt.compare(jelszo, felhasznalo.jelszo))) {
    return res.status(401).json({ hiba: 'Hibás név vagy jelszó.' });
  }

  res.json({
    token: tokenKeszit(felhasznalo),
    felhasznalo: { felhasznaloID: felhasznalo.felhasznaloID, nev: felhasznalo.nev }
  });
});

// GET /api/auth/me  (profil oldalhoz)
router.get('/me', auth, async (req, res) => {
  const [sorok] = await db.query(
    'SELECT felhasznaloID, nev, email, telefonszam FROM Felhasznalo WHERE felhasznaloID = ?',
    [req.felhasznalo.felhasznaloID]
  );
  if (!sorok[0]) return res.status(404).json({ hiba: 'A felhasználó nem található.' });
  res.json(sorok[0]);
});

module.exports = router;
