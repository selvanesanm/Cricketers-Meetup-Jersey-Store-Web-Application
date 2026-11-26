const form = document.querySelector(".registration-form");
const message = document.querySelector("#form-message");
const submitButton = form.querySelector(".submit-button");
const emailInput = form.querySelector('[name="email"]');
const loginRequired = document.querySelector("#login-required");
const loginRequiredMessage = document.querySelector("#login-required-message");
const registrationCount = document.querySelector("#registration-count");
let registrationFull = false;
let loggedIn = false;

async function updateRegistrationCount() {
    try {
        const { response, result } = await window.apiRequest(
            "/api/registration-count",
            undefined,
            "GET"
        );
        if (!response.ok) {
            throw new Error(result.error || "Could not read the registration count.");
        }

        registrationFull = result.full;
        registrationCount.textContent = result.full
            ? `${result.registered} / ${result.capacity} seats registered — registration is full.`
            : `${result.registered} / ${result.capacity} seats registered — ${result.remaining} remaining.`;
        submitButton.disabled = !loggedIn || registrationFull;
    } catch (error) {
        registrationCount.textContent = error.message;
    }
}

async function checkLogin() {
    form.hidden = true;
    try {
        const { response, result } = await window.apiRequest(
            "/api/session",
            undefined,
            "GET"
        );
        if (!response.ok) {
            loginRequired.hidden = false;
            submitButton.disabled = true;
            return;
        }

        emailInput.value = result.email;
        emailInput.readOnly = true;
        loggedIn = true;
        submitButton.disabled = registrationFull;
        form.hidden = false;
        loginRequired.hidden = true;
    } catch (error) {
        loginRequired.hidden = false;
        loginRequiredMessage.textContent = error.message;
    }
}

updateRegistrationCount();
checkLogin();

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!loggedIn) {
        loginRequired.hidden = false;
        return;
    }

    if (!form.reportValidity()) {
        return;
    }

    const values = new FormData(form);
    const payload = {
        full_name: values.get("full_name").trim(),
        email: values.get("email").trim(),
        phone: values.get("phone").trim(),
        aadhaar: values.get("aadhaar").trim(),
        age: Number(values.get("age")),
        gender: values.get("gender"),
        pass_type: values.get("pass_type"),
        city: values.get("city").trim(),
        terms_accepted: values.get("terms_accepted") === "yes"
    };

    submitButton.disabled = true;
    message.textContent = "Submitting your registration…";
    message.className = "form-message";

    try {
        const { response, result } = await window.apiRequest(
            "/api/registrations",
            payload
        );

        if (!response.ok) {
            if (response.status === 401) {
                window.location.href = "auth.html";
                return;
            }
            throw new Error(result.error || "Registration could not be completed.");
        }

        form.reset();
        message.textContent = result.message;
        message.className = "form-message success-message";
        await updateRegistrationCount();
    } catch (error) {
        message.textContent = error.message === "Failed to fetch"
            ? "Could not reach the server. Check that the Python API is running."
            : error.message;
        message.className = "form-message error-message";
        await updateRegistrationCount();
    } finally {
        submitButton.disabled = false;
    }
});

form.addEventListener("reset", function () {
    message.textContent = "The form has been cleared.";
    message.className = "form-message";
});
