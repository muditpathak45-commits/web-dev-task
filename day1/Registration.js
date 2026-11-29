
const registrationForm = document.getElementById("registrationForm");

const countrySearch = document.getElementById("countrySearch");
const stateSearch = document.getElementById("stateSearch");

const countrySelect = document.getElementById("country");
const stateSelect = document.getElementById("state");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");

let countriesList = [];
let statesList = [];

const today = new Date();
document.getElementById("dob").max = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

function validatePasswordMatch() {
    passwordInput.setCustomValidity(
        passwordInput.value.length >= 8 &&
        /[0-9]/.test(passwordInput.value) &&
        /[!@#$%^&*(),.?":{}|<>]/.test(passwordInput.value)
            ? ""
            : "Use at least 8 characters, including a number and a special character."
    );
    confirmPasswordInput.setCustomValidity(
        confirmPasswordInput.value && confirmPasswordInput.value !== passwordInput.value
            ? "Passwords do not match."
            : ""
    );
}

passwordInput.addEventListener("input", validatePasswordMatch);
confirmPasswordInput.addEventListener("input", validatePasswordMatch);

registrationForm.addEventListener("submit", function (event) {
    validatePasswordMatch();
    if (!registrationForm.checkValidity()) {
        event.preventDefault();
        registrationForm.reportValidity();
    }
});

registrationForm.addEventListener("reset", function () {
    passwordInput.setCustomValidity("");
    confirmPasswordInput.setCustomValidity("");
});


async function loadCountries() {

    countrySelect.innerHTML = '<option value="">Select Country</option>';

    try {

        const response = await fetch(
            "https://countriesnow.space/api/v0.1/countries"
        );

        if (!response.ok) {
            throw new Error(`Country request failed: ${response.status}`);
        }

        const result = await response.json();

        countriesList = result.data.map(function (item) {
            return item.country;
        });

        displayCountries(countriesList);

        countrySelect.disabled = false;

    } catch (error) {

        console.error("Country API Error:", error);

        countrySelect.innerHTML =
            '<option value="">Unable to load countries</option>';

    }
}



function displayCountries(countries) {

    countrySelect.innerHTML = '<option value="">Select Country</option>';

    countries.forEach(function (country) {

        const option = document.createElement("option");

        option.value = country;
        option.textContent = country;

        countrySelect.appendChild(option);

    });

}



countrySearch.addEventListener("input", function () {

    const searchValue = this.value.trim().toLowerCase();

    const filteredCountries = countriesList.filter(function (country) {

        return country.toLowerCase().includes(searchValue);

    });

    displayCountries(filteredCountries);

});



async function loadStates(country) {

    stateSelect.innerHTML = '<option value="">Select State</option>';

    stateSelect.disabled = true;

    stateSearch.value = "";
    stateSearch.disabled = true;

    statesList = [];

    if (!country) {
        return;
    }

    try {

        const response = await fetch(
            "https://countriesnow.space/api/v0.1/countries/states",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    country: country
                })
            }
        );

        if (!response.ok) {
            throw new Error(`State request failed: ${response.status}`);
        }

        const result = await response.json();

        statesList = result.data.states.map(function (state) {
            return state.name;
        });

        displayStates(statesList);

        stateSelect.disabled = false;
        stateSearch.disabled = false;

    } catch (error) {

        console.error("State API Error:", error);

        stateSelect.innerHTML =
            '<option value="">Unable to load states</option>';

    }

}



function displayStates(states) {

    stateSelect.innerHTML = '<option value="">Select State</option>';

    states.forEach(function (state) {

        const option = document.createElement("option");

        option.value = state;
        option.textContent = state;

        stateSelect.appendChild(option);

    });

}


stateSearch.addEventListener("input", function () {

    const searchValue = this.value.trim().toLowerCase();

    const filteredStates = statesList.filter(function (state) {

        return state.toLowerCase().includes(searchValue);

    });

    displayStates(filteredStates);

});

countrySelect.addEventListener("change", function () {

    loadStates(this.value);

});


registrationForm.addEventListener("reset", function () {

    setTimeout(function () {

        countrySearch.value = "";
        stateSearch.value = "";

        countrySelect.innerHTML =
            '<option value="">Select Country</option>';

        displayCountries(countriesList);

        countrySelect.disabled = false;

        stateSelect.innerHTML =
            '<option value="">Select Country first</option>';

        stateSelect.disabled = true;

        stateSearch.disabled = true;

    }, 0);

});

loadCountries();
