const form = document.getElementById("demoForm");
const feedback = document.getElementById("feedback");
const submitBtn = document.getElementById("submitBtn");

fetch("/api/visit", { method: "POST" }).catch(() => {});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  feedback.textContent = "";
  submitBtn.disabled = true;

  try {
    const response = await fetch("/api/demo-submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName
          password: document.getElementById("displayName").value,
        consent: document.getElementById("consent").checked,
        website: form.elements.website.value
      })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Could not submit.");
    feedback.textContent = "Demo submission received. Thanks for testing!";
  } catch (error) {
    feedback.textContent = error.message || "Something went wrong.";
  } finally {
    submitBtn.disabled = false;
  }
});
