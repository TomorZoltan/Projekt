export let profile = [];

async function loadProfiles() {
    try {
        const response = await fetch('http://localhost:3000/api/felhasznalok');
        profile = await response.json(); // Now 'profile' holds your MySQL rows!

        console.log(profile[0])
    } catch (error) {
        console.error('Failed to load profiles:', error);
    }
}

// Run when the page loads
loadProfiles();