const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/foglalasok/sajat – a bejelentkezett felhasználó foglalásai (profil oldal)
router.get('/sajat', auth, async (req, res) => {
  const [sorok] = await db.query(
    `SELECT fg.foglalasID, fg.fo, s.szallasID, s.nev, s.ar, s.hely, s.kep, s.kepNev,
            t.nev AS tulajNev, t.telefonszam AS tulajTelefon
       FROM Foglalas fg
       JOIN Szallas s     ON s.szallasID = fg.szallasID
       JOIN Felhasznalo t ON t.felhasznaloID = s.felhasznaloID
      WHERE fg.felhasznaloID = ?
      ORDER BY fg.foglalasID DESC`,
    [req.felhasznalo.felhasznaloID]
  );
  res.json(sorok);
});

// POST /api/foglalasok  { szallasID, fo }
router.post('/', auth, async (req, res) => {
  const szallasID = Number(req.body.szallasID);
  const fo = Number(req.body.fo);

  if (!Number.isInteger(szallasID) || szallasID <= 0) {
    return res.status(400).json({ hiba: 'Érvénytelen szállás.' });
  }
  if (!Number.isInteger(fo) || fo <= 0) {
    return res.status(400).json({ hiba: 'A létszám pozitív egész szám legyen.' });
  }

  const kapcsolat = await db.getConnection();
  try {
    await kapcsolat.beginTransaction();

    // FOR UPDATE: két egyszerre érkező foglalás közül csak az egyik mehet át
    const [sorok] = await kapcsolat.query(
      'SELECT szallasID, maxFo, lefoglalva, felhasznaloID FROM Szallas WHERE szallasID = ? FOR UPDATE',
      [szallasID]
    );
    const szallas = sorok[0];

    if (!szallas) {
      await kapcsolat.rollback();
      return res.status(404).json({ hiba: 'A szállás nem található.' });
    }
    if (szallas.felhasznaloID === req.felhasznalo.felhasznaloID) {
      await kapcsolat.rollback();
      return res.status(403).json({ hiba: 'A saját szállásodat nem foglalhatod le.' });
    }
    if (szallas.lefoglalva) {
      await kapcsolat.rollback();
      return res.status(409).json({ hiba: 'Ez a szállás már le van foglalva.' });
    }
    if (fo > szallas.maxFo) {
      await kapcsolat.rollback();
      return res.status(400).json({ hiba: `Ebbe a szállásba legfeljebb ${szallas.maxFo} fő fér.` });
    }

    const [eredmeny] = await kapcsolat.query(
      'INSERT INTO Foglalas (szallasID, felhasznaloID, fo) VALUES (?, ?, ?)',
      [szallasID, req.felhasznalo.felhasznaloID, fo]
    );
    await kapcsolat.query('UPDATE Szallas SET lefoglalva = TRUE WHERE szallasID = ?', [szallasID]);

    await kapcsolat.commit();
    res.status(201).json({ foglalasID: eredmeny.insertId, szallasID, fo });
  } catch (err) {
    await kapcsolat.rollback();
    throw err;
  } finally {
    kapcsolat.release();
  }
});

// DELETE /api/foglalasok/:id – saját foglalás lemondása
router.delete('/:id', auth, async (req, res) => {
  const kapcsolat = await db.getConnection();
  try {
    await kapcsolat.beginTransaction();

    const [sorok] = await kapcsolat.query(
      'SELECT szallasID FROM Foglalas WHERE foglalasID = ? AND felhasznaloID = ? FOR UPDATE',
      [req.params.id, req.felhasznalo.felhasznaloID]
    );
    if (!sorok[0]) {
      await kapcsolat.rollback();
      return res.status(404).json({ hiba: 'A foglalás nem található, vagy nem a tiéd.' });
    }

    await kapcsolat.query('DELETE FROM Foglalas WHERE foglalasID = ?', [req.params.id]);
    await kapcsolat.query('UPDATE Szallas SET lefoglalva = FALSE WHERE szallasID = ?', [sorok[0].szallasID]);

    await kapcsolat.commit();
    res.status(204).end();
  } catch (err) {
    await kapcsolat.rollback();
    throw err;
  } finally {
    kapcsolat.release();
  }
});

module.exports = router;
