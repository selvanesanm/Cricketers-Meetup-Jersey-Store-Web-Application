const tabButtons = document.querySelectorAll(".tab-button");
const forms = document.querySelectorAll(".auth-form");

tabButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const formId = button.dataset.form;

        forms.forEach(function (form) {
            form.classList.toggle("hidden", form.id !== formId);
        });

        tabButtons.forEach(function (tab) {
            tab.classList.toggle("active", tab === button);
        });
    });
});

forms.forEach(function (form) {
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const values = new FormData(form);
        const isLogin = form.id === "login-form";
        const payload = isLogin
            ? {
                email: values.get("email").trim(),
                password: values.get("password")
            }
            : {
                full_name: values.get("full_name").trim(),
                email: values.get("email").trim(),
                password: values.get("password"),
                agree: values.get("agree") === "on"
            };
        const message = form.querySelector(".form-message");
        const submitButton = form.querySelector('[type="submit"]');

        submitButton.disabled = true;
        message.textContent = isLogin ? "Checking your login…" : "Creating your account…";

        try {
            const { response, result } = await window.apiRequest(
                isLogin ? "/api/login" : "/api/accounts",
                payload
            );

            if (!response.ok) {
                throw new Error(result.error || "Request could not be completed.");
            }

            message.textContent = result.message;
            if (isLogin) {
                message.className = "form-message success-message";
                localStorage.setItem("accountName", result.name);
                window.location.href = "home.html";
            } else {
                message.className = "form-message success-message";
                form.reset();
                document.querySelector("#login-email").value = payload.email;
                document.querySelector('[data-form="login-form"]').click();
                document.querySelector("#login-form .form-message").textContent =
                    result.message;
                document.querySelector("#login-form .form-message").className =
                    "form-message success-message";
            }
        } catch (error) {
            message.textContent = error.message === "Failed to fetch"
                ? "Could not reach the server. Check that the website is running."
                : error.message;
            message.className = "form-message error-message";
        } finally {
            submitButton.disabled = false;
        }
    });
});
