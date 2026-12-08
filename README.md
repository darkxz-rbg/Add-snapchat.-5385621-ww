# SnapTracker Demo

A mobile-friendly, Snapchat-inspired **independent demo**. It does not authenticate with Snapchat and must not be used to collect real Snapchat passwords, recovery codes, or tokens.

## What it does

- Sends an email when the demo page is opened.
- Sends an email when a visitor submits a fictional display name and explicitly consents.
- Stores a limited local event log in `data/events.json`.
- Does not collect visitor identity, passwords, or Snapchat account information.

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Add your Resend API key to `RESEND_API_KEY`.
4. In Resend, verify a sender domain and set `EMAIL_FROM` to that verified sender.
5. Keep `NOTIFY_TO=nakaloko63@gmail.com`.
6. Run:

   ```bash
   npm install
   npm start
   ```

7. Open `http://localhost:3000`.

## Email setup

Create an account at https://resend.com/ and create an API key. Keep it secret in the hosting provider's environment-variable settings. Never put it in browser JavaScript or commit `.env` to GitHub.

Resend may require verifying your sender domain before sending to arbitrary recipient addresses. Set `EMAIL_FROM` to an approved sender address in your Resend account.

## Publish

Deploy this Node.js app to a host that supports Node 20 (for example, Render or Replit). Configure the same environment variables in the host's secret/environment settings. Set `APP_BASE_URL` to the public site URL if you later add absolute links.

For persistent event history, attach persistent storage or use a database; the JSON file can be lost on some ephemeral hosting plans.

## Important

- The visitor email records a page-open event only. It does not identify the visitor.
- Demo submissions contain only the display name the visitor chooses to provide.
- The demo is visibly labeled as independent and not affiliated with Snap Inc.
- No real Snapchat sign-in, password capture, or account access is implemented.
