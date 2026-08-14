# EternalUnion — Personal Profile Site

A single-page personal profile website (hero, about, values, gallery, contact form)
with a small Node.js/Express backend that saves contact form submissions to a
local SQLite database.

## Project structure

```
eternalunion/
├── public/
│   └── index.html          <- the whole frontend (design from Figma/Stitch)
├── server/
│   └── server.js           <- Express backend + API
├── package.json
├── .env.example
└── README.md
```

## How it works

- The Express server serves `public/index.html` (and any static assets) directly.
- The contact form on the page submits to `POST /api/contact`.
- Submissions are validated and saved into a SQLite file at `server/data.db`
  (created automatically on first run).
- You can view submitted messages at:
  `https://YOUR-DOMAIN/api/messages?key=YOUR_ADMIN_KEY`
  (set `ADMIN_KEY` — see below — otherwise it defaults to `changeme`, which
  you should NOT leave as-is in production).

## Run it locally

Requirements: Node.js 18+ installed.

```bash
npm install
npm start
```

Then open http://localhost:3000 in your browser.

To set a custom admin key locally, copy `.env.example` to `.env` and edit it,
or just set an environment variable before starting:

```bash
ADMIN_KEY=my-secret-key npm start
```

## Deploying it (simple way — Render.com, free tier)

Render is the simplest option because it runs both your frontend and backend
as one service — no separate hosting needed.

1. **Put this project on GitHub.**
   - Create a new repository on GitHub.
   - Push this folder's contents to it (drag-and-drop upload works too if
     you don't want to use git commands).

2. **Create a Render account.**
   - Go to https://render.com and sign up (free) with your GitHub account.

3. **Create a new Web Service.**
   - Click "New +" → "Web Service".
   - Connect the GitHub repo you just created.

4. **Configure it:**
   - **Name:** eternalunion (or anything you like)
   - **Region:** closest to you
   - **Branch:** main
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

5. **Add an environment variable:**
   - Under "Environment", add `ADMIN_KEY` with a private value only you know.

6. **Click "Create Web Service".**
   - Render will build and deploy automatically. In a couple of minutes
     you'll get a live URL like `https://eternalunion.onrender.com`.

That's it — your site and backend are both live at that one URL.
(Note: on Render's free tier, the service "sleeps" after inactivity and the
first request after a while takes ~30–50 seconds to wake up. That's normal
for free hosting.)

### Alternative: Railway.app

Same idea as Render — connect your GitHub repo, it auto-detects Node.js,
set the `ADMIN_KEY` environment variable, and deploy. Also has a free tier.

## Notes on the database

This uses SQLite (a single file, `server/data.db`) for simplicity — no
separate database server to set up. This is perfect for a personal site
with light traffic. On Render's free tier, note that the filesystem resets
on redeploys, so for a permanent record of messages long-term, consider
either backing up `data.db` periodically or swapping in an email notification
(e.g. via a service like Resend or SendGrid) instead of/alongside storage.
