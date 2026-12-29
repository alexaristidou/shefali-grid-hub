# Deploying Shefali’s Learning Hub to Vercel (100% Free Hosting + Free Cloud Sync)

This app requires **zero build step** and **zero third-party packages**, so deploying it to Vercel takes ~3 minutes.

## Step 1: Push to GitHub
Create a private GitHub repository (e.g. `shefali-grid-hub`) and push this folder:

```bash
git init
git add .
git commit -m "Initial build: Grid Handoffs Learning Hub"
git branch -M main
git remote add origin https://github.com/<your-username>/shefali-grid-hub.git
git push -u origin main
```

## Step 2: Import into Vercel (Free Hobby Plan)
1. Go to [vercel.com](https://vercel.com) → **Add New → Project**.
2. Import your `shefali-grid-hub` repository.
3. Keep Framework Preset as **Other** and leave Build Command blank.
4. Click **Deploy** — Vercel gives you a shareable live HTTPS link immediately!

## Step 3: Add Free Cross-Device Cloud Sync (Upstash Redis)
So Shefali’s progress, module notes, custom glossary terms, bookmarks, and auto-updated news persist across her laptop, iPad, and phone:
1. Inside your Vercel project → **Storage** tab → **Browse Marketplace** → select **Upstash for Redis** (Free tier: 500k requests/month, no credit card, never pauses).
2. Click **Create & Connect** to your project — Vercel automatically injects `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## Step 4: Add Your Anthropic Claude API Key
Inside your Vercel project → **Settings → Environment Variables**, add:
- `ANTHROPIC_API_KEY` = your Anthropic API key (`sk-ant-...`)
- *(Optional)* `HUB_PASSCODE` = a short shared passphrase (e.g., `mccombs-wharton`) if you want editing/refreshing locked behind a simple passcode while keeping reading open.
- *(Optional)* `CRON_SECRET` = any random string so only Vercel’s daily cron scheduler can invoke `/api/cron`.

Redeploy once (**Deployments → Redeploy**) so the new environment variables take effect.

## Automatic Updates
- `vercel.json` schedules `/api/cron` to run **every day at 12:00 UTC** (7:00 AM CT / 8:00 AM ET), pulling fresh RSS feeds across PJM, ERCOT, NERC, FERC, EPRI, Utility Dive, T&D World, and Texas/Pennsylvania utilities, summarizing and flagging them with Claude, and automatically refreshing the Weekly Digest & Exec-Ed Case every Monday.
- Shefali can also click **Refresh & Analyze Now**, **Generate Fresh Weekly Digest**, **+ Add Link / Hearing**, or **Explain This** anytime from the link you share with her.
