const express = require("express")
const app = express()

const db = require('./database');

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