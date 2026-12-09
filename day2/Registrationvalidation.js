const nameInput = document.getElementById("fullname");
const emailInput = document.getElementById("email");
const mobileInput = document.getElementById("mobile");
const dobInput = document.getElementById("dob");
const genderInput = document.getElementById("gender");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");
const addressInput = document.getElementById("address");
const countrySelect = document.getElementById("country");
const stateSelect = document.getElementById("state");
const form = document.getElementById("registration-form");
const successMessage = document.getElementById("success-message");
const today = new Date();
dobInput.max = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

function showError(input, message) {
    const errorElement =
        document.getElementById(`${input.id}-error`) ||
        document.getElementById(`${input.id}Error`);

    if (errorElement) {
        errorElement.textContent = message;
    }
    input.setAttribute("aria-invalid", "true");
}

function clearError(input) {
    const errorElement =
        document.getElementById(`${input.id}-error`) ||
        document.getElementById(`${input.id}Error`);

    if (errorElement) {
        errorElement.textContent = "";
    }
    input.removeAttribute("aria-invalid");
}

function validateName() {
    const name = nameInput.value.trim();
    const namePattern = /^\p{L}+(?: \p{L}+)*$/u;

    if (name === "") {
        showError(nameInput, "Name cannot be empty");
        return false;
    }

    if (name.length < 3 || !namePattern.test(name)) {
        showError(nameInput, "Name must be at least 3 letters and contain only letters and single spaces");
        return false;
    }

    clearError(nameInput);
    return true;
}


function validateEmail() {
    const email = emailInput.value.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {
        showError(emailInput, "Email cannot be empty");
        return false;
    }

    if (!emailPattern.test(email)) {
        showError(emailInput, "Invalid email address");
        return false;
    }

    clearError(emailInput);
    return true;
}


function validateMobile() {
    mobileInput.value = mobileInput.value.replace(/[^0-9]/g, "").slice(0, 10);
    const mobile = mobileInput.value.trim();

    const mobilePattern = /^[0-9]{10}$/;

    if (mobile === "") {
        showError(mobileInput, "Mobile number cannot be empty");
        return false;
    }

    if (!mobilePattern.test(mobile)) {
        showError(mobileInput, "Enter a valid 10 digit mobile number");
        return false;
    }

    clearError(mobileInput);
    return true;
}

function validatePassword() {
    const password = passwordInput.value;

    if (password.trim() === "") {
        showError(passwordInput, "Password cannot be empty");
        return false;
    }

    if (password.length < 8) {
        showError(passwordInput, "Password must contain at least 8 characters");
        return false;
    }

    if (!/[0-9]/.test(password)) {
        showError(passwordInput, "Password must contain at least one number");
        return false;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        showError(passwordInput, "Password must contain at least one special character");
        return false;
    }

    clearError(passwordInput);
    return true;
}

function validateConfirmPassword() {
    if (confirmPasswordInput.value === "") {
        showError(confirmPasswordInput, "Please confirm your password");
        return false;
    }

    if (confirmPasswordInput.value !== passwordInput.value) {
        showError(confirmPasswordInput, "Passwords do not match");
        return false;
    }

    clearError(confirmPasswordInput);
    return true;
}


async function loadCountries() {
    try {
        const response = await fetch(
            "https://countriesnow.space/api/v0.1/countries"
        );

        if (!response.ok) {
            throw new Error(`Country request failed: ${response.status}`);
        }

        const result = await response.json();

        result.data.forEach(function (country) {
            const option = document.createElement("option");

            option.value = country.country;
            option.textContent = country.country;

            countrySelect.appendChild(option);
        });

    } catch (error) {
        showError(countrySelect, "Unable to load countries. Please try again.");
        console.error("Unable to load countries:", error);
    }
}

async function loadStates(country) {
    stateSelect.innerHTML = '<option value="">Select State</option>';
    stateSelect.disabled = true;

    if (!country) {
        return;
    }

    try {
        const response = await fetch(
            `https://countriesnow.space/api/v0.1/countries/states/q?country=${encodeURIComponent(country)}`
        );

        if (!response.ok) {
            throw new Error(`State request failed: ${response.status}`);
        }

        const result = await response.json();

        if (result.error || !result.data || !Array.isArray(result.data.states)) {
            throw new Error(result.msg || "State API returned an invalid response");
        }

        result.data.states.forEach(function (state) {
            const option = document.createElement("option");

            option.value = state.name;
            option.textContent = state.name;

            stateSelect.appendChild(option);
        });

        stateSelect.disabled = false;
        clearError(stateSelect);

    } catch (error) {
        showError(stateSelect, "Unable to load states. Please try again.");
        console.error("Unable to load states:", error);
    }
}


loadCountries();


countrySelect.addEventListener("change", function () {
    loadStates(this.value);
    clearError(countrySelect);
    clearError(stateSelect);
});

function setPasswordVisibility(input, button, isVisible) {
    input.type = isVisible ? "text" : "password";

    const fieldLabel = input.id === "confirm-password" ? "confirm password" : "password";
    const label = `${isVisible ? "Hide" : "Show"} ${fieldLabel}`;
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
    button.setAttribute("aria-pressed", String(isVisible));
}

function togglePassword(input, button) {
    setPasswordVisibility(input, button, input.type === "password");
}

const passwordToggle = document.getElementById("password-toggle");
const confirmPasswordToggle = document.getElementById("confirm-password-toggle");

if (passwordToggle) {
    passwordToggle.addEventListener("click", function () {
        togglePassword(passwordInput, this);
    });
}

if (confirmPasswordToggle) {
    confirmPasswordToggle.addEventListener("click", function () {
        togglePassword(confirmPasswordInput, this);
    });
}

nameInput.addEventListener("input", validateName);

emailInput.addEventListener("input", validateEmail);

mobileInput.addEventListener("input", validateMobile);

mobileInput.addEventListener("keydown", function (event) {
    const allowedKeys = [
        "Backspace",
        "Delete",
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Tab",
        "Home",
        "End"
    ];

    if (
        event.key.length === 1 &&
        !/^[0-9]$/.test(event.key) &&
        !event.ctrlKey &&
        !event.metaKey
    ) {
        event.preventDefault();
    }

    if (allowedKeys.includes(event.key) || event.ctrlKey || event.metaKey) {
        return;
    }
});

mobileInput.addEventListener("paste", function (event) {
    event.preventDefault();
    const pastedText = (event.clipboardData || window.clipboardData).getData("text");
    const digits = pastedText.replace(/[^0-9]/g, "").slice(0, 10);
    mobileInput.value = digits;
    validateMobile();
});

dobInput.addEventListener("change", function () {
    if (dobInput.value && dobInput.value > dobInput.max) {
        showError(dobInput, "Date of birth cannot be in the future");
    } else if (dobInput.value) {
        clearError(dobInput);
    }
});

genderInput.addEventListener("change", function () {
    if (genderInput.value) {
        clearError(genderInput);
    }
});

passwordInput.addEventListener("input", function () {
    validatePassword();

    if (confirmPasswordInput.value !== "") {
        validateConfirmPassword();
    }
});

confirmPasswordInput.addEventListener("input", validateConfirmPassword);

addressInput.addEventListener("input", function () {
    if (addressInput.value.trim()) {
        clearError(addressInput);
    }
});

form.addEventListener("submit", async function (event) {
    event.preventDefault();
    successMessage.textContent = "";

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMobileValid = validateMobile();
    const isPasswordValid = validatePassword();
    const isConfirmPasswordValid = validateConfirmPassword();

    let isFormValid = true;

    if (!dobInput.value) {
        showError(dobInput, "Please select your date of birth");
        isFormValid = false;
    } else if (dobInput.value > dobInput.max) {
        showError(dobInput, "Date of birth cannot be in the future");
        isFormValid = false;
    } else {
        clearError(dobInput);
    }

    if (!genderInput.value) {
        showError(genderInput, "Please select your gender");
        isFormValid = false;
    } else {
        clearError(genderInput);
    }

    if (addressInput.value.trim().length < 5) {
        showError(addressInput, "Address must contain at least 5 characters");
        isFormValid = false;
    } else {
        clearError(addressInput);
    }

    if (!countrySelect.value) {
        showError(countrySelect, "Please select a country");
        isFormValid = false;
    } else {
        clearError(countrySelect);
    }

    if (!stateSelect.value) {
        showError(stateSelect, "Please select a state");
        isFormValid = false;
    } else {
        clearError(stateSelect);
    }

    if (
        isNameValid &&
        isEmailValid &&
        isMobileValid &&
        isPasswordValid &&
        isConfirmPasswordValid &&
        isFormValid
    ) {
        const email = emailInput.value.trim();
        const credentialsKey = TaskAuth.credentialKey(email);
        const profileKey = `task-user-name:${encodeURIComponent(email.toLowerCase())}`;

        try {
            if (localStorage.getItem(credentialsKey)) {
                showError(emailInput, "An account with this email already exists. Please log in.");
                return;
            }

            const credential = await TaskAuth.createCredential(passwordInput.value);
            localStorage.setItem(credentialsKey, JSON.stringify(credential));
            localStorage.setItem(profileKey, nameInput.value.trim());
            successMessage.textContent = "Registration successful! Redirecting to login";
            window.setTimeout(function () {
                window.location.href = "Loginvalidation.html";
            }, 1200);
        } catch (error) {
            console.error("Unable to save registration:", error);
            showError(emailInput, "Unable to save registration. Please try again.");
        }
    }
});

form.addEventListener("reset", function () {
    successMessage.textContent = "";
    setPasswordVisibility(passwordInput, passwordToggle, false);
    setPasswordVisibility(confirmPasswordInput, confirmPasswordToggle, false);
    form.querySelectorAll("small").forEach(function (errorElement) {
        errorElement.textContent = "";
    });
    form.querySelectorAll("[aria-invalid]").forEach(function (input) {
        input.removeAttribute("aria-invalid");
    });
    stateSelect.innerHTML = '<option value="">Select Country first</option>';
    stateSelect.disabled = true;
});