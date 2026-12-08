require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const fs = require("fs");
const { Resend } = require("resend");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const NOTIFY_TO = process.env.NOTIFY_TO || "nakaloko63@gmail.com";
const EMAIL_FROM = process.env.EMAIL_FROM || "SnapTracker Demo <onboarding@resend.dev>";
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const dataDir = path.join(__dirname, "data");
const eventsFile = path.join(dataDir, "events.json");
fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(eventsFile)) fs.writeFileSync(eventsFile, "[]");

function readEvents() {
  try { return JSON.parse(fs.readFileSync(eventsFile, "utf8")); }
  catch { return []; }
}
function writeEvent(event) {
  const events = readEvents();
  events.unshift(event);
  fs.writeFileSync(eventsFile, JSON.stringify(events.slice(0, 500), null, 2));
}
function safeText(value, max = 80) {
  return String(value || "").replace(/[<>]/g, "").trim().slice(0, max);
}
async function notify(subject, html) {
  if (!resend) {
    console.warn("Email not sent: configure RESEND_API_KEY in .env");
    return;
  }
  try {
    await resend.emails.send({ from: EMAIL_FROM, to: [NOTIFY_TO], subject, html });
  } catch (error) {
    console.error("Email notification failed:", error.message);
  }
}

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"]
    }
  }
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
