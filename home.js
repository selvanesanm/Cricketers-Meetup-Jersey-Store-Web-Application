const profilePanel = document.querySelector("#home-profile");
const profileGreeting = document.querySelector("#home-profile-greeting");
const logoutButton = document.querySelector("#home-logout");
const accountName = localStorage.getItem("accountName");

if (accountName) {
    profileGreeting.textContent = "Welcome, " + accountName + "!";
    profilePanel.hidden = false;
}

logoutButton.addEventListener("click", function () {
    localStorage.removeItem("accountName");
    profilePanel.hidden = true;
    window.apiRequest("/api/logout").catch(function () {
        window.location.reload();
    });
});
