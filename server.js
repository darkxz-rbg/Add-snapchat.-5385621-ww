
const form = document.getElementById("demoForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const displayName = document
    .getElementById("displayName").value.trim();

  if (!displayName) {
    message.textContent = "Enter a demo username.";
    return;
  }

  try {
    const response = await fetch("/api/demo-submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        displayName,
        consent: true
      })
    });

    const result = await response.json();
    message.textContent = result.message || "Demo submitted!";
  } catch {
    message.textContent = "Something went wrong.";
  }
});

}));
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false
});
app.use("/api/", apiLimiter);

app.post("/api/visit", async (req, res) => {
  const event = {
    type: "visit",
    at: new Date().toISOString()
  };
  writeEvent(event);
  res.json({ ok: true });
  await notify(
    "SnapTracker demo: someone opened the page",
    `<h2>SnapTracker demo visit</h2><p>Someone opened your demo page.</p><p>Time: ${event.at}</p><p>No account credentials or visitor identity were collected.</p>`
  );
});

app.post("/api/demo-submit", async (req, res) => {
  const { displayName, consent, website } = req.body || {};

  // Honeypot field: bots that fill this get a generic success response.
  if (website) return res.json({ ok: true });
  if (consent !== true) return res.status(400).json({ ok: false, message: "Please confirm this is a demo submission." });

  const name = safeText(displayName, 40);
  if (!name) return res.status(400).json({ ok: false, message: "Enter a demo display name." });

  const event = {
    type: "demo_submission",
    displayName: name,
    at: new Date().toISOString()
  };
  writeEvent(event);
  res.json({ ok: true, message: "Demo submission received." });

  await notify(
    "SnapTracker demo: a display name was submitted",
    `<h2>SnapTracker demo submission</h2><p>Display name: ${escapeHtml(name)}</p><p>Time: ${event.at}</p><p>This is fictional demo data, not Snapchat account information.</p>`
  );
});

app.get("/api/status", (req, res) => {
  res.json({
    ok: true,
    emailConfigured: Boolean(resend),
    recipient: NOTIFY_TO
  });
});

// Local/private admin dashboard. Protect it with a randomly generated ADMIN_TOKEN
// before exposing it publicly; dashboard endpoint intentionally omitted in this starter.
app.get("/health", (req, res) => res.json({ ok: true }));

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

app.listen(PORT, () => {
  console.log(`SnapTracker demo running at http://localhost:${PORT}`);
  console.log(`Notification recipient: ${NOTIFY_TO}`);
  console.log(`Email configured: ${Boolean(resend)}`);
});
