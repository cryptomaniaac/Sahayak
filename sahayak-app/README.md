# Sahayak — AI Chatbot Ticketing System

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=YOUR_GITHUB_REPO_URL&env=JWT_SECRET,GROQ_API_KEY&envDescription=JWT_SECRET%20is%20required%20(any%20random%20string).%20GROQ_API_KEY%20is%20optional%20-%20get%20a%20free%20one%20at%20console.groq.com&project-name=sahayak&repository-name=sahayak)

## Get the button working (2 minutes, one-time)

The button above needs a real GitHub repo URL to clone from — replace
`YOUR_GITHUB_REPO_URL` once you've pushed this project:

```bash
# 1. Create a new empty repo on github.com (no README/license), then:
git remote add origin https://github.com/YOUR_USERNAME/sahayak.git
git branch -M main
git push -u origin main
```

Then edit the button link above: swap `YOUR_GITHUB_REPO_URL` for
`https://github.com/YOUR_USERNAME/sahayak`. Commit that change and push
again. Now the badge is live — anyone (including you) can click **Deploy
with Vercel**, it'll ask for `JWT_SECRET` (type anything) and
`GROQ_API_KEY` (optional, paste one from console.groq.com or leave blank),
then builds and gives you a live `https://sahayak-xxxx.vercel.app` URL
automatically — no CLI needed.

A single deployable Next.js app for your SIH prototype: signup/login, an
AI chatbot that raises and tracks support tickets, and an admin dashboard —
frontend and backend in one project, free-tier only.

## Structure

```
pages/
  index.js              the whole frontend (auth, chat, tickets, admin)
  _app.js                loads global styles
  api/
    auth/signup.js       POST — create account
    auth/login.js        POST — log in
    auth/logout.js       POST — log out
    auth/me.js           GET  — current user
    chat.js               POST — the chatbot (Groq API, or rule-based fallback)
    tickets/index.js      GET  — list tickets
    tickets/[id].js        GET/PATCH — single ticket, status update (admin only)
lib/
  store.js                in-memory data (users + tickets)
  auth.js                  JWT cookie helpers
styles/globals.css         fonts + Tailwind
```

**Storage note:** data lives in memory and resets on cold start / redeploy —
completely fine for a hackathon demo. Mention "production version adds a
real database (MongoDB Atlas free tier)" as future scope in your PPT.

## 1. Install

```bash
npm install
```

## 2. Set environment variables

Copy `.env.example` to `.env.local` and fill in:

- `JWT_SECRET` — any random string (required)
- `GROQ_API_KEY` — free key from https://console.groq.com (optional — the
  bot works without it too, just with simpler rule-based replies instead
  of full AI understanding)

## 3. Run locally

```bash
npm run dev
```

Open http://localhost:3000. Sign up as a new user, or log in as the seeded
admin: `admin@demo.com` / `admin123`.

## 4. Deploy to Vercel

```bash
npm install -g vercel   # one-time
vercel login
vercel deploy --prod
```

Then add `JWT_SECRET` and `GROQ_API_KEY` in the Vercel dashboard
(Project → Settings → Environment Variables) — `.env.local` is only read
locally, production needs the vars set there too. Redeploy after adding
them.

That's it — one URL, chatbot + tickets + admin dashboard, all live.
