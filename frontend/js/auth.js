const API_BASE_URL = "http://localhost:3000/api/users";

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const toggleLoginPassword = document.getElementById("toggleLoginPassword");
const toggleRegisterPassword = document.getElementById(
  "toggleRegisterPassword",
);
const toggleRegisterConfirmPassword = document.getElementById(
  "toggleRegisterConfirmPassword",
);

function togglePassword(inputId, iconElement) {
  const input = document.getElementById(inputId);

  if (input.type === "password") {
    input.type = "text";
    iconElement.className = "bi bi-eye-slash password-toggle";
  } else {
    input.type = "password";
    iconElement.className = "bi bi-eye password-toggle";
  }
}

if (toggleLoginPassword) {
  toggleLoginPassword.addEventListener("click", function () {
    togglePassword("loginPassword", this);
  });
}

if (toggleRegisterPassword) {
  toggleRegisterPassword.addEventListener("click", function () {
    togglePassword("registerPassword", this);
  });
}

if (toggleRegisterConfirmPassword) {
  toggleRegisterConfirmPassword.addEventListener("click", function () {
    togglePassword("registerConfirmPassword", this);
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    const message = document.getElementById("loginMessage");

    message.className = "text-danger small mb-3";
    message.textContent = "";

    if (!email || !password) {
      message.textContent = "Please fill in all fields.";
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        loginMessage.textContent = data.message || "Login failed.";
        return;
      }

      localStorage.setItem("userId", data.userId);
      localStorage.setItem("username", data.username);
      localStorage.setItem("email", email);
      localStorage.setItem("rememberMe", rememberMe);

      loginMessage.className = "text-success small mb-3";
      loginMessage.textContent = "Login successful.";

      window.location.href = `homepage.html?userId=${data.userId}`;
    } catch (error) {
      console.error(error);
      loginMessage.textContent = "Could not connect to the server.";
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const confirmPassword = document
      .getElementById("registerConfirmPassword")
      .value.trim();

    const registerMessage = document.getElementById("registerMessage");

    registerMessage.className = "text-danger small mb-3";
    registerMessage.textContent = "";

    if (
      username === "" ||
      email === "" ||
      password === "" ||
      confirmPassword === ""
    ) {
      registerMessage.textContent = "Please fill in all fields.";
      return;
    }

    if (password.length < 6) {
      registerMessage.textContent = "Password must be at least 6 characters.";
      return;
    }

    if (password !== confirmPassword) {
      registerMessage.textContent = "Passwords do not match.";
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        registerMessage.textContent = data.message || "Registration failed.";
        return;
      }

      registerMessage.className = "text-success small mb-3";
      registerMessage.textContent = "Account created successfully.";

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1000);
    } catch (error) {
      console.error(error);
      registerMessage.textContent = "Could not connect to the server.";
    }
  });
}
