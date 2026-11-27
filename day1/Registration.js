
const registrationForm = document.getElementById("registrationForm");

const countrySearch = document.getElementById("countrySearch");
const stateSearch = document.getElementById("stateSearch");

const countrySelect = document.getElementById("country");
const stateSelect = document.getElementById("state");

let countriesList = [];
let statesList = [];

// ----------------------------------------
// 1. LOAD COUNTRIES FROM API
// ----------------------------------------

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


// ----------------------------------------
// 2. DISPLAY COUNTRIES IN DROPDOWN
// ----------------------------------------

function displayCountries(countries) {

    countrySelect.innerHTML = '<option value="">Select Country</option>';

    countries.forEach(function (country) {

        const option = document.createElement("option");

        option.value = country;
        option.textContent = country;

        countrySelect.appendChild(option);

    });

}


// ----------------------------------------
// 3. COUNTRY SEARCH
// ----------------------------------------

countrySearch.addEventListener("input", function () {

    const searchValue = this.value.trim().toLowerCase();

    const filteredCountries = countriesList.filter(function (country) {

        return country.toLowerCase().includes(searchValue);

    });

    displayCountries(filteredCountries);

});


// ----------------------------------------
// 4. LOAD STATES FROM API
// ----------------------------------------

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


// ----------------------------------------
// 5. DISPLAY STATES IN DROPDOWN
// ----------------------------------------

function displayStates(states) {

    stateSelect.innerHTML = '<option value="">Select State</option>';

    states.forEach(function (state) {

        const option = document.createElement("option");

        option.value = state;
        option.textContent = state;

        stateSelect.appendChild(option);

    });

}


// ----------------------------------------
// 6. STATE SEARCH
// ----------------------------------------

stateSearch.addEventListener("input", function () {

    const searchValue = this.value.trim().toLowerCase();

    const filteredStates = statesList.filter(function (state) {

        return state.toLowerCase().includes(searchValue);

    });

    displayStates(filteredStates);

});


// ----------------------------------------
// 7. COUNTRY CHANGE EVENT
// ----------------------------------------

countrySelect.addEventListener("change", function () {

    loadStates(this.value);

});


// ----------------------------------------
// 8. FORM RESET
// ----------------------------------------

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


// ----------------------------------------
// 9. INITIALIZE COUNTRY API
// ----------------------------------------

loadCountries();
