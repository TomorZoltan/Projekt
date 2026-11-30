# Szálláska backend

Express + MySQL. A `../web` mappában lévő weboldalt is kiszolgálja.

## Indítás

1. `npm install`
2. Másold le a `.env.example` fájlt `.env` néven, és töltsd ki (DB jelszó, `JWT_SECRET`).
3. Hozd létre az adatbázist: `mysql -u root -p < schema.sql`
4. (Opcionális) Töltsd fel az 5 meglévő szállással: `npm run seed`
   – kiírja a "Szalláska tulaj" felhasználó jelszavát, jegyezd fel.
5. `npm start` → http://localhost:3000

## Végpontok

| Metódus | Útvonal | Bejelentkezés | Mit csinál |
|---|---|---|---|
| POST | `/api/auth/register` | nem | Regisztráció `{nev, jelszo, email?, telefonszam?}` → token |
| POST | `/api/auth/login` | nem | Belépés `{nev, jelszo}` → token |
| GET | `/api/auth/me` | igen | Saját adatok (profil) |
| GET | `/api/szallasok` | nem | Összes szállás (`?szabad=1`: csak a szabadok) |
| GET | `/api/szallasok/:id` | nem | Egy szállás + tulaj neve, telefonja |
| GET | `/api/szallasok/sajat` | igen | Saját feltöltött szállások |
| POST | `/api/szallasok` | igen | Új szállás `{nev, ar, hely, maxFo, leiras?, kep?, kepNev?}` |
| PUT | `/api/szallasok/:id` | igen (tulaj) | Szállás módosítása |
| DELETE | `/api/szallasok/:id` | igen (tulaj) | Szállás törlése |
| POST | `/api/foglalasok` | igen | Foglalás `{szallasID, fo}` |
| GET | `/api/foglalasok/sajat` | igen | Saját foglalások (profil oldal) |
| DELETE | `/api/foglalasok/:id` | igen | Saját foglalás lemondása |

A bejelentkezést igénylő végpontokhoz a login/regisztráció által adott tokent kell küldeni:
`Authorization: Bearer <token>`

## Frontendből (példa)

```js
// Lista
const hazak = await (await fetch('/api/szallasok')).json();

// Belépés
const r = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nev, jelszo })
});
const { token, felhasznalo } = await r.json();
localStorage.setItem('token', token);

// Foglalás
await fetch('/api/foglalasok', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
  body: JSON.stringify({ szallasID: 1, fo: 2 })
});
```

## Megjegyzések

- A jelszavak bcrypt hash-ként tárolódnak, a belépés JWT tokennel működik.
- A `Szallas` táblába az ER-diagramhoz képest bekerült egy `leiras` mező (a weboldal ezt a szöveget jeleníti meg), a `Felhasznalo` táblába pedig a `telefonszam` (a README is ezt írja).
- A foglalás az ER-diagram szerint egyszerű: egy szállás vagy foglalt, vagy szabad (dátumok nincsenek).
