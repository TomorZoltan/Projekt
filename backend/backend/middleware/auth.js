const jwt = require('jsonwebtoken');

// Bejelentkezést igénylő végpontokhoz: Authorization: Bearer <token>
function auth(req, res, next) {
  const fejlec = req.headers.authorization || '';
  const [tipus, token] = fejlec.split(' ');

  if (tipus !== 'Bearer' || !token) {
    return res.status(401).json({ hiba: 'Bejelentkezés szükséges.' });
  }

  try {
    const adat = jwt.verify(token, process.env.JWT_SECRET);
    req.felhasznalo = { felhasznaloID: adat.felhasznaloID, nev: adat.nev };
    next();
  } catch {
    res.status(401).json({ hiba: 'Érvénytelen vagy lejárt bejelentkezés.' });
  }
}

module.exports = auth;
