const searchInput = document.querySelector("#jersey-search");
const searchMessage = document.querySelector("#search-message");
const jerseyCards = document.querySelectorAll(".ss, .o, .i, .jj");
const orderDialog = document.querySelector("#order-dialog");
const orderForm = document.querySelector("#order-form");
const orderMessage = document.querySelector("#order-message");
const orderButton = orderForm.querySelector('[type="submit"]');

const jerseyNames = {
    "rcb-red": "RCB red",
    "csk-yellow": "CSK yellow",
    "mumbai-blue": "Mumbai blue",
    "team-white": "team white",
    "ipl-purple": "IPL purple",
    "gujarat-blue": "Gujarat blue",
    "punjab-red": "Punjab red",
    "lsg-blue": "LSG blue",
    "hyderabad-orange": "Hyderabad orange",
    "delhi-blue": "Delhi blue",
    "rajasthan-pink": "Rajasthan pink",
    "rcb-black": "RCB black",
    "cricket-blue": "cricket blue",
    "all-teams": "all-teams"
};

searchInput.addEventListener("input", function () {
    const searchText = searchInput.value.toLowerCase();
    let visibleCards = 0;

    jerseyCards.forEach(function (card) {
        const cardIsVisible = card.textContent.toLowerCase().includes(searchText);
        card.style.display = cardIsVisible ? "" : "none";

        if (cardIsVisible) {
            visibleCards++;
        }
    });

    searchMessage.textContent = visibleCards === 0
        ? "No jerseys found."
        : visibleCards + " jersey result(s) found.";
});

document.querySelectorAll(
    ".ss .buy-link, .o .buy-link, .i .buy-link, .jj .buy-link"
).forEach(function (button) {
    button.addEventListener("click", function () {
        const card = button.closest(".ss, .o, .i, .jj");
        const size = card.querySelector('select[name="size"]').value;
        const jerseyCode = button.dataset.jerseyCode;

        orderForm.elements.jersey_code.value = jerseyCode;
        orderForm.elements.size.value = size;
        orderDialog.querySelector("#order-title").textContent =
            "Order the " + jerseyNames[jerseyCode] + " jersey";
        orderMessage.textContent = "";
        orderMessage.className = "order-message";
        orderDialog.showModal();
        orderForm.elements.full_name.focus();
    });
});

document.querySelector("#close-order").addEventListener("click", function () {
    orderDialog.close();
});

orderForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!orderForm.reportValidity()) {
        return;
    }

    const values = new FormData(orderForm);
    const payload = {
        full_name: values.get("full_name").trim(),
        phone: values.get("phone").trim(),
        aadhaar: values.get("aadhaar").trim(),
        jersey_code: values.get("jersey_code"),
        size: values.get("size")
    };

    orderButton.disabled = true;
    orderMessage.textContent = "Placing your order…";
    orderMessage.className = "order-message";

    try {
        const { response, result } = await window.apiRequest("/api/orders", payload);

        if (!response.ok) {
            throw new Error(result.error || "Order could not be completed.");
        }

        orderMessage.textContent = result.message;
        orderMessage.className = "order-message success-message";
        orderForm.reset();
    } catch (error) {
        orderMessage.textContent = error.message === "Failed to fetch"
            ? "Could not reach the server. Check that the Python API is running."
            : error.message;
        orderMessage.className = "order-message error-message";
    } finally {
        orderButton.disabled = false;
    }
});
