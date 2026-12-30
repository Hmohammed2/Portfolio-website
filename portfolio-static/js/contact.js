document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  const successEl = document.getElementById("form-success");
  const submitButton = document.getElementById("contact-submit");
  const submitLabel = document.getElementById("contact-submit-label");

  if (!form) return;

  // Local Express server runs on port 5002:7777.
  // Production requests use your existing /api proxy.
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);

  const API_URL = isLocal
    ? `http://${location.hostname}:5002/api/send-email`
    : "/api/send-email";

  const setStatus = (message, isError = false) => {
    if (!statusEl) return;

    statusEl.textContent = message;
    statusEl.classList.toggle("text-rose-400", isError);
    statusEl.classList.toggle("text-gray-400", !isError);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitButton?.disabled) return;

    // Collect values safely using FormData.
    const values = new FormData(form);

    const payload = {
      name: String(values.get("name") ?? "").trim(),
      email: String(values.get("email") ?? "").trim(),
      company: String(values.get("company") ?? "").trim(),
      store_url: String(values.get("store_url") ?? "").trim(),
      issues: String(values.get("issues") ?? "").trim(),
      website: String(values.get("website") ?? ""),
    };

    // Disable button while sending.
    if (submitButton) submitButton.disabled = true;

    if (submitLabel) {
      submitLabel.textContent = "Sending…";
    }

    setStatus("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let message = "Unable to send your message. Please try again.";

        if (response.status === 400) {
          const result = await response.json().catch(() => null);

          if (typeof result?.error === "string") {
            message = result.error;
          }
        }

        throw new Error(message);
      }

      // Success
      form.reset();
      form.classList.add("hidden");

      if (successEl) {
        successEl.classList.remove("hidden");
        successEl.focus();
      }
    } catch (error) {
      console.error("Contact submission failed:", error);

      setStatus(
        error instanceof TypeError
          ? "Couldn't connect. Please try again or email me directly."
          : error.message,
        true,
      );
    } finally {
      if (submitButton) submitButton.disabled = false;

      if (submitLabel) {
        submitLabel.textContent = "Send enquiry";
      }
    }
  });
});
