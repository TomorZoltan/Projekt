// Feltölti az adatbázist a weboldalon már meglévő 5 szállással (web/javascript/hazak.js).
// Futtatás: npm run seed   (csak üres Szallas táblába tölt)
require('dotenv').config();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('./db');

const szallasok = [
  {
    nev: 'Panorámás apartman', ar: 33000, hely: 'Horvátország (Adria-part)', maxFo: 2,
    kep: './kepek/elso szallas/elso_szallas_info_kepek.png', kepNev: 'elso_szallas_info_kepek.png',
    leiras: 'Modern, világos apartman panorámás terasszal, ahonnan egyenesen az Adriára nyílik a kilátás. Nyitott terű nappali, teljesen felszerelt konyha-étkező, kényelmes hálószoba, üvegfalas zuhanyzós fürdőszoba várja a vendégeket. Pároknak és kisebb családoknak ideális pihenéshez.   Érkezés: 15:00 · Távozás: 10:00 · Max. 2 fő'
  },
  {
    nev: 'Balaton-parti faház', ar: 38000, hely: 'Balaton', maxFo: 4,
    kep: './kepek/masodik szallas/balaton_parti_fahaz_info_kepek.png', kepNev: 'balaton_parti_fahaz_info_kepek.png',
    leiras: 'Kétszintes faház közvetlenül a Balaton partján, terasszal és gondozott kerttel. Napnyugtakor a móló és a tűzrakó hely a legjobb hely a pihenésre. Bent légkondícionált, világos terek és felszerelt konyha várja a vendégeket.    Érkezés: 15:00 · Távozás: 10:00 · Max. 4 fő'
  },
  {
    nev: 'Noszvaji hegyvidéki házikó', ar: 32000, hely: 'Noszvaj', maxFo: 4,
    kep: './kepek/harmadik szallas/noszvaji_hegyvideki_haziko_info_kepek.png', kepNev: 'noszvaji_hegyvideki_haziko_info_kepek.png',
    leiras: 'Hangulatos hegyvidéki házikó Noszvajon, erdős-dombos környezetben. A kandallós nappali, a két hálószoba és az üvegfalas zuhanyzós fürdőszoba mellett a kilátással bíró terasz teszi teljessé a kikapcsolódást családoknak és barátoknak.  Érkezés: 15:00 · Távozás: 10:00 · Max. 4 fő'
  },
  {
    nev: 'Őrségi faház a természet ölelésében', ar: 30000, hely: 'Őrség', maxFo: 4,
    kep: './kepek/negyedik szallas/orsegi_fahaz_info_kepek.png', kepNev: 'orsegi_fahaz_info_kepek.png',
    leiras: 'Ez a szállás Őrség zöld csendjében, tágas kerttel és egy közeli tóval. Kandallós nappali, két hálószoba és fedett terasz várja azokat, akik a természetben töltenék a pihenést (grillezésre is van lehetőség).   Érkezés: 15:00 · Távozás: 10:00 · Max. 4 fő'
  },
  {
    nev: 'Pécsi belvárosi apartman', ar: 24000, hely: 'Pécs', maxFo: 2,
    kep: './kepek/otodik szallas/pecsi_belvarosi_apartman_info_kepek.png', kepNev: 'pecsi_belvarosi_apartman_info_kepek.png',
    leiras: 'Kényelmes apartman Pécs belvárosában, a legfontosabb látnivalók sétatávolságban. Külön hálószoba, nappali étkezősarokkal és teljesen felszerelt konyha teszi ideálissá a párok és a városnéző utazók számára.  Érkezés: 15:00 · Távozás: 10:00 · Max. 2 fő'
  }
];

(async () => {
  const [[{ db_szam }]] = await db.query('SELECT COUNT(*) AS db_szam FROM Szallas');
  if (db_szam > 0) {
    console.log('A Szallas tábla nem üres, nincs mit feltölteni.');
    return db.end();
  }

  // A szállásokhoz kell egy tulajdonos. Jelszava véletlen, kiírjuk egyszer.
  const jelszo = crypto.randomBytes(9).toString('base64url');
  const hash = await bcrypt.hash(jelszo, 10);
  const [tulaj] = await db.query(
    'INSERT INTO Felhasznalo (nev, jelszo) VALUES (?, ?)',
    ['Szalláska tulaj', hash]
  );

  for (const sz of szallasok) {
    await db.query(
      `INSERT INTO Szallas (nev, ar, hely, leiras, kep, kepNev, maxFo, felhasznaloID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [sz.nev, sz.ar, sz.hely, sz.leiras, sz.kep, sz.kepNev, sz.maxFo, tulaj.insertId]
    );
  }

  console.log(`${szallasok.length} szállás feltöltve.`);
  console.log(`Tulajdonos felhasználó: "Szalláska tulaj", jelszó: ${jelszo}`);
  await db.end();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
