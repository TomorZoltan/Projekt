const express = require("express")
const cors = require('cors');
const app = express()
app.use(cors());

//import { profile, register } from "../web/register.js";

const db = require('./database');

const Register = () => {
const username = profile[profile.length+1].name;
const email = 'peter@gmail.com';
const jelszo = profile[profile.length+1].password

/*db.execute(
    'INSERT INTO felhasznalo (nev, email,jelszo) VALUES (?, ?, ?)',
    [username, email, jelszo],
    (err, results) => {
        if (err) {
            console.error(err);
            return;
        }

        console.log('Sikeres beszúrás!', results.insertId);
    }
);*/}
app.get('/api/felhasznalok', (req, res) => {
    db.query('SELECT * FROM felhasznalo', (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error' });
        }

        // Send the rows straight to the frontend as JSON
        res.json(results);
    });
});


app.get("/",(req,res)=>{
    res.send("Elso oldal")})



const PORT = 3000;
app.listen(PORT,()=>{
    console.log("Szerver fut!")
})
