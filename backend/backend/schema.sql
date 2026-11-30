CREATE DATABASE IF NOT EXISTS szallaska
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_hungarian_ci;

USE szallaska;

CREATE TABLE IF NOT EXISTS Felhasznalo (
  felhasznaloID INT AUTO_INCREMENT PRIMARY KEY,
  nev           VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(100) NULL UNIQUE,
  telefonszam   VARCHAR(30)  NULL,
  jelszo        VARCHAR(255) NOT NULL  -- bcrypt hash, soha nem sima jelszó
);

CREATE TABLE IF NOT EXISTS Szallas (
  szallasID     INT AUTO_INCREMENT PRIMARY KEY,
  nev           VARCHAR(150) NOT NULL,
  ar            INT          NOT NULL,           -- Ft / éjszaka
  hely          VARCHAR(150) NOT NULL,
  leiras        TEXT         NULL,               -- a szállás oldalon megjelenő szöveg
  kep           VARCHAR(255) NULL,               -- kép elérési útja
  kepNev        VARCHAR(255) NULL,               -- kép neve / alt szöveg
  maxFo         INT          NOT NULL,
  felhasznaloID INT          NOT NULL,           -- a feltöltő (tulajdonos)
  lefoglalva    BOOLEAN      NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_szallas_felhasznalo
    FOREIGN KEY (felhasznaloID) REFERENCES Felhasznalo(felhasznaloID)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Foglalas (
  foglalasID    INT AUTO_INCREMENT PRIMARY KEY,
  szallasID     INT NOT NULL,
  felhasznaloID INT NOT NULL,
  fo            INT NOT NULL,
  CONSTRAINT fk_foglalas_szallas
    FOREIGN KEY (szallasID) REFERENCES Szallas(szallasID)
    ON DELETE CASCADE,
  CONSTRAINT fk_foglalas_felhasznalo
    FOREIGN KEY (felhasznaloID) REFERENCES Felhasznalo(felhasznaloID)
    ON DELETE CASCADE
);
