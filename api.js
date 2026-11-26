window.apiRequest = async function (path, payload, method) {
    const localApiBase = ["8000", "5173"].includes(window.location.port)
        ? ""
        : "http://" + window.location.hostname + ":8000";
    const options = {
        method: method || "POST",
        credentials: "include"
    };
    if (payload !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(payload);
    }
    const response = await fetch(localApiBase + path, options);

    if (!response.headers.get("content-type")?.includes("application/json")) {
        throw new Error(
            "The server did not return JSON. Start FastAPI at http://127.0.0.1:8000 and try again."
        );
    }

    return { response: response, result: await response.json() };
};
