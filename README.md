
# Pinterest Downloader - Demo (Frontend + Backend)

This repository is a **demo** that shows how a frontend UI can connect to a Node.js backend which in turn uses the Pinterest API to fetch pin metadata and stream media to users.

**Important:** This is for educational/demo purposes only. Downloading or distributing other users' content may violate Pinterest's terms and copyright laws. Use responsibly.

## What is included
- `public/index.html` - Frontend UI (demo)
- `assets/css/style.css` - Extracted CSS
- `assets/js/main.js` - Frontend JS (demo logic)
- `server.js` - Node.js Express backend with OAuth & proxy endpoints
- `.env.example` - Environment variables example
- `package.json` - Node project file
- `README.md`, `LICENSE`

## Setup (locally)
1. Clone this repo
2. Copy `.env.example` to `.env` and fill your Pinterest app credentials.
3. Install dependencies
```bash
npm install
```
4. Run the server
```bash
npm run dev
```
5. Open `http://localhost:3000` in your browser.

## OAuth Flow (high level)
1. Visit `/auth` to start OAuth with Pinterest.
2. After consent, Pinterest will redirect to your `REDIRECT_URI` (e.g. `/auth/callback`) with a code.
3. Server exchanges code for an access token (stored in memory for demo).

## Endpoints
- `GET /auth` - Start OAuth
- `GET /auth/callback` - OAuth redirect
- `GET /api/pin/:pinId` - Fetch pin metadata (requires access token)
- `GET /download-pin/:pinId` - Proxy download of pin media (requires access token)

## Notes & Next steps
- Replace in-memory token store with a secure DB for production.
- Add proper error handling, retries, rate limit handling, and logging.
- Respect Pinterest terms and copyright.
- Use HTTPS in production.
