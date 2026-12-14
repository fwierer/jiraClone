const API_BASE_URL = "http://localhost:3000/api/users";

const userDetailsForm = document.getElementById("userDetailsForm");
const usernameInput = document.getElementById("userUsername");
const emailInput = document.getElementById("userEmail");
const passwordInput = document.getElementById("userPassword");
const message = document.getElementById("userDetailsMessage");

const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");

if (!userId) {
    window.location.href = "login.html";
}

if (username) {
    usernameInput.value = username;
}

userDetailsForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    message.className = "text-danger small mb-3";
    message.textContent = "";

    if (username === "" || email === "") {
        message.textContent = "Username and email are required.";
        return;
    }

    const body = {
        username,
        email,
    };

    if (password !== "") {
        body.password = password;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/edit/${userId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.message || "Update failed.";
            return;
        }

        localStorage.setItem("username", data.user.username);

        message.className = "text-success small mb-3";
        message.textContent = "User details updated successfully.";
    } catch (error) {
        console.error(error);
        message.textContent = "Could not connect to the server.";
    }
});