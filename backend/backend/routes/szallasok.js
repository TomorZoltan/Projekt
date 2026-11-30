const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

const MEZOK = 'szallasID, nev, ar, hely, leiras, kep, kepNev, maxFo, lefoglalva';

const kiir = (sor) => ({ ...sor, lefoglalva: Boolean(sor.lefoglalva) });

// Közös ellenőrzés létrehozáshoz / módosításhoz
function ellenoriz(body) {
  const nev = String(body.nev || '').trim();
  const hely = String(body.hely || '').trim();
  const ar = Number(body.ar);
  const maxFo = Number(body.maxFo);

  if (!nev || nev.length > 150) return { hiba: 'Add meg a szállás nevét (max. 150 karakter).' };
  if (!hely || hely.length > 150) return { hiba: 'Add meg a helyszínt (max. 150 karakter).' };
  if (!Number.isInteger(ar) || ar <= 0) return { hiba: 'Az ár pozitív egész szám legyen.' };
  if (!Number.isInteger(maxFo) || maxFo <= 0) return { hiba: 'A maximális létszám pozitív egész szám legyen.' };

  return {
    adat: {
      nev, hely, ar, maxFo,
      leiras: body.leiras ? String(body.leiras) : null,
      kep: body.kep ? String(body.kep) : null,
      kepNev: body.kepNev ? String(body.kepNev) : null
    }
  };
}

// GET /api/szallasok            – összes szállás
// GET /api/szallasok?szabad=1   – csak a nem lefoglaltak
router.get('/', async (req, res) => {
  const szuro = req.query.szabad === '1' ? 'WHERE lefoglalva = FALSE' : '';
  const [sorok] = await db.query(`SELECT ${MEZOK} FROM Szallas ${szuro} ORDER BY szallasID`);
  res.json(sorok.map(kiir));
});

// GET /api/szallasok/sajat – a bejelentkezett felhasználó feltöltött szállásai
router.get('/sajat', auth, async (req, res) => {
  const [sorok] = await db.query(
    `SELECT ${MEZOK} FROM Szallas WHERE felhasznaloID = ? ORDER BY szallasID`,
    [req.felhasznalo.felhasznaloID]
  );
  res.json(sorok.map(kiir));
});

// GET /api/szallasok/:id – egy szállás részletei + a tulaj elérhetősége
router.get('/:id', async (req, res) => {
  const [sorok] = await db.query(
    `SELECT s.szallasID, s.nev, s.ar, s.hely, s.leiras, s.kep, s.kepNev, s.maxFo, s.lefoglalva,
            f.nev AS tulajNev, f.telefonszam AS tulajTelefon
       FROM Szallas s
       JOIN Felhasznalo f ON f.felhasznaloID = s.felhasznaloID
      WHERE s.szallasID = ?`,
    [req.params.id]
  );
  if (!sorok[0]) return res.status(404).json({ hiba: 'A szállás nem található.' });
  res.json(kiir(sorok[0]));
});

// POST /api/szallasok – új szállás feltöltése (bejelentkezve)
router.post('/', auth, async (req, res) => {
  const { hiba, adat } = ellenoriz(req.body);
  if (hiba) return res.status(400).json({ hiba });

  const [eredmeny] = await db.query(
    `INSERT INTO Szallas (nev, ar, hely, leiras, kep, kepNev, maxFo, felhasznaloID)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [adat.nev, adat.ar, adat.hely, adat.leiras, adat.kep, adat.kepNev, adat.maxFo, req.felhasznalo.felhasznaloID]
  );
  res.status(201).json({ szallasID: eredmeny.insertId, ...adat, lefoglalva: false });
});

// PUT /api/szallasok/:id – módosítás (csak a tulaj)
router.put('/:id', auth, async (req, res) => {
  const { hiba, adat } = ellenoriz(req.body);
  if (hiba) return res.status(400).json({ hiba });

  const [eredmeny] = await db.query(
    `UPDATE Szallas
        SET nev = ?, ar = ?, hely = ?, leiras = ?, kep = ?, kepNev = ?, maxFo = ?
      WHERE szallasID = ? AND felhasznaloID = ?`,
    [adat.nev, adat.ar, adat.hely, adat.leiras, adat.kep, adat.kepNev, adat.maxFo,
     req.params.id, req.felhasznalo.felhasznaloID]
  );
  if (eredmeny.affectedRows === 0) {
    return res.status(404).json({ hiba: 'A szállás nem található, vagy nem a tiéd.' });
  }
  res.json({ szallasID: Number(req.params.id), ...adat });
});

// DELETE /api/szallasok/:id – törlés (csak a tulaj; a hozzá tartozó foglalások is törlődnek)
router.delete('/:id', auth, async (req, res) => {
  const [eredmeny] = await db.query(
    'DELETE FROM Szallas WHERE szallasID = ? AND felhasznaloID = ?',
    [req.params.id, req.felhasznalo.felhasznaloID]
  );
  if (eredmeny.affectedRows === 0) {
    return res.status(404).json({ hiba: 'A szállás nem található, vagy nem a tiéd.' });
  }
  res.status(204).end();
});

module.exports = router;
