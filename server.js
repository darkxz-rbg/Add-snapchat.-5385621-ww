  
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const fs = require("fs");
const { Resend } = require("resend");

const app = express();
const PORT = process.env.PORT || 3000;

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const NOTIFY_TO = process.env.NOTIFY_TO;

const dataDir = path.join(__dirname, "data");
const eventsFile = path.join(dataDir, "events.json");

fs.mkdirSync(dataDir, { recursive: true });

if (!fs.existsSync(eventsFile)) {
  fs.writeFileSync(eventsFile, "[]");
}

app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/", rateLimit({
  windowMs: 60000,
  limit: 20
}));

app.post("/api/demo-submit", async (req, res) => {
  const { displayName, consent } = req.body || {};

  if (consent !== true || typeof displayName !== "string") {
    return res.status(400).json({ ok: false });
  }

  const name = displayName
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 40);

  if (!name) {
    return res.status(400).json({ ok: false });
  }

  const event = {
    type: "demo_submission",
    displayName: name,
    time: new Date().toISOString()
  };

  const events = JSON.parse(
    fs.readFileSync(eventsFile, "utf8")
  );

  events.unshift(event);

  fs.writeFileSync(
    eventsFile,
    JSON.stringify(events.slice(0, 500), null, 2)
  );

  if (resend && NOTIFY_TO) {
    try {
      await resend.emails.send({
        from: "Demo <onboarding@resend.dev>",
        to: [NOTIFY_TO],
        subject: "Demo submission",
        text: `Demo username: ${name}\nTime: ${event.time}`
      });
    } catch (error) {
      console.error("Email error:", error.message);
    }
  }

  res.json({
    ok: true,
    message: "Demo submitted successfully!"
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
