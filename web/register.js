export let profile = []

export const register = () => {
    const j = document.getElementById("password")
    if (j.value == document.getElementById("password_again").value) {
        let jelszo = j.value;
        let nev = document.getElementById("name").value;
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
async function exportToDatabase() {
  try {
    const response = await fetch('http://localhost:3000/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(new_profile)
    });

    const result = await response.json();
    console.log(result);
  } catch (error) {
    console.error('Fetch failed:', error);
  }
}

exportToDatabase();



}