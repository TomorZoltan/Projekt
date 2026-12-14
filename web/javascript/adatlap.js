

import { hazak } from "./hazak.js";

const main = document.getElementById("main");

// A "További szállások" kártyák képei (a hazak.js sorrendjében)
const boritok = [
    "./kepek/elso szallas/haz.png",
    "./kepek/masodik szallas/egeszhaz.png",
    "./kepek/harmadik szallas/teljeshaz.png",
    "./kepek/negyedik szallas/teljes.png",
    "./kepek/otodik szallas/utcai_kep.png"
];

function adatlap(index) {
    const haz = hazak[index];

    // Az "Érkezés: .. · Távozás: .." részt kivesszük a leírásból, hogy külön jelenjen meg
    const meta = haz.szoveg.match(/Érkezés:\s*([\d:]+)\s*·\s*Távozás:\s*([\d:]+)/);
    const leiras = meta ? haz.szoveg.slice(0, meta.index).trim() : haz.szoveg;
    const ar = haz.ar.toLocaleString("hu-HU");

    const idopontok = meta
        ? `<div><dt>Érkezés</dt><dd>${meta[1]}-tól</dd></div>
           <div><dt>Távozás</dt><dd>${meta[2]}-ig</dd></div>`
        : "";

    const tobbi = hazak.map((h, i) => i === index ? "" :
        `<div class="kep_felsorolas kicsi" data-haz="${i}" tabindex="0" role="link" style="--foto: url('${boritok[i]}')">
            <h3>${h.nev}</h3>
        </div>`).join("");

    main.innerHTML = `<h2>${haz.nev}</h2>
        <img src="${haz.kep}" alt="${haz.nev} képei">
        <div class="reszletek">
            <div id="textbox">${leiras}</div>
            <aside class="foglalas">
                <div class="foglalas-ar"><strong>${ar} Ft</strong> / éjszaka</div>
                <dl class="foglalas-lista">
                    ${idopontok}
                    <div><dt>Vendégek</dt><dd>legfeljebb ${haz.fo} fő</dd></div>
                </dl>
                <button type="button" class="foglalas_gomb" id="foglalas_gomb">Foglalás</button>
                <p class="foglalas-jegyzet" id="foglalas_jegyzet">A foglalás még fejlesztés alatt van.</p>
            </aside>
        </div>
        <section class="tovabbi">
            <h3>További szállások</h3>
            <div class="tovabbi-grid">${tobbi}</div>
        </section>`;

    document.getElementById("foglalas_gomb").addEventListener("click", () => {
        document.getElementById("foglalas_jegyzet").classList.add("latszik");
    });

    main.querySelectorAll("[data-haz]").forEach((kartya) => {
        const megnyit = () => adatlap(Number(kartya.dataset.haz));
        kartya.addEventListener("click", megnyit);
        kartya.addEventListener("keydown", (e) => { if (e.key === "Enter") megnyit(); });
    });

    window.scrollTo({ top: 0 });
}

// Amikor a script.js kirajzol egy adatlapot (van #textbox, de még nincs .reszletek),
// kitaláljuk a nevéből, melyik szállás, és lecseréljük.
new MutationObserver(() => {
    if (!main.querySelector("#textbox") || main.querySelector(".reszletek")) return;
    const cim = main.querySelector("h2");
    const nev = cim ? cim.childNodes[0].textContent.trim() : "";
    const index = hazak.findIndex((h) => h.nev === nev);
    if (index !== -1) adatlap(index);
}).observe(main, { childList: true });
