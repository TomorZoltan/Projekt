export let profile = []

export const register = () => {
    const j = document.getElementById("password")
    if (j.value == document.getElementById("password_again").value) {
        jelszo = j.value;
        nev = document.getElementById("name").value;
        document.getElementById("error").style = "visibility: hidden";
        //TEST
        window.alert("Sikeres regisztráció")
     main.innerHTML = login_page;

    }
    else{
        document.getElementById("error").style = "visibility: visible";
        document.getElementById("password_again").value = "";
        document.getElementById("password").value = "";
       }
    const new_profile = {
        name: nev,
        password: jelszo
    }
    profile.push(new_profile)

}