const express = require("express")
const app = express()

import { profile, register } from "../web/register.js";

const db = require('./database');

const username = profile[0].name;
const email = 'peter@gmail.com';
const jelszo = profile[0].password

db.execute(
    'INSERT INTO felhasznalo (nev, email,jelszo) VALUES (?, ?, ?)',
    [username, email, jelszo],
    (err, results) => {
        if (err) {
            console.error(err);
            return;
        }

        console.log('Sikeres beszúrás!', results.insertId);
    }
);


db.query('SELECT * FROM felhasznalo', (err, results) => {
    if (err) {
        console.error(err);
        return;
    }

    console.log(results);
});


app.get("/",(req,res)=>{
    res.send("Elso oldal")})



const PORT = 3000;
app.listen(PORT,()=>{
    console.log("Szerver fut!")
})