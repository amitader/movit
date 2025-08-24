function validateAuthForm() {
    const emailField = document.getElementById('emailField');
    const passwordField = document.getElementById('passwordField');
    const loginButton = document.getElementById('loginButton');
    const createUserButton = document.getElementById('createUserButton');

    // Check if both fields have a value after trimming whitespace
    const isFormValid = emailField.value.trim() !== '' && passwordField.value.trim() !== '';

    // Enable or disable the buttons based on the validity
    loginButton.disabled = !isFormValid;
    createUserButton.disabled = !isFormValid;
}

window.initLoginPage = function() {
    if (AccessToken) {
        navigateTo("/lists");
    }

    const emailField = document.getElementById('emailField');
    const passwordField = document.getElementById('passwordField');
    const loginButton = document.getElementById('loginButton');
    const createUserButton = document.getElementById('createUserButton');

    // Attach the main click handlers
    if (loginButton) {
        loginButton.onclick = login;
    }
    if (createUserButton) {
        createUserButton.onclick = createUser;
    }

    // --- NEW: Attach listeners to the input fields ---
    // The 'input' event fires every time the user types, pastes, or deletes text.
    if (emailField) {
        emailField.addEventListener('input', validateAuthForm);
    }
    if (passwordField) {
        passwordField.addEventListener('input', validateAuthForm);
    }

    // --- NEW: Run the validation once on page load ---
    // This ensures the buttons start in a disabled state if the fields are empty.
    validateAuthForm();
}

async function createUser() {

    const emailField = document.getElementById('emailField');
    const passwordField = document.getElementById('passwordField');
    const response = await fetchWithAlert(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailField.value, password: passwordField.value })
    });

    if (!response) return;

    const user = await response.json();
    console.log(user);
    alert(`User Created: ${user.email}`);

    emailField.value = '';
    passwordField.value = '';
}

async function login() {


    const emailField = document.getElementById('emailField');
    const passwordField = document.getElementById('passwordField');
    const errorContainer = document.getElementById('authError');

    // Hide previous errors
    errorContainer.style.display = 'none';

    const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordField.value, email: emailField.value })
    });

    if (!response || !response.ok) {
        // Show the error in our new div instead of an alert
        errorContainer.textContent = "Login failed. Please check your email and password.";
        errorContainer.style.display = 'block';
        return;
    }

    const user = await response.json();
    localStorage.setItem('AccessToken', user.token);
    localStorage.setItem('RefreshToken', user.refresh_token);

     AccessToken = user.token; 
    
    // On success, no need for an alert, just redirect
    updateHeaderUI();
    navigateTo("/lists");
}