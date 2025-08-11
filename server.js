
// server.js - simple Node.js backend to demonstrate Pinterest OAuth and media proxy
require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;

// Basic security & static
const cors = require('cors');
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend
app.use('/', express.static(path.join(__dirname, 'public')));

// In-memory token store for demo ONLY (use DB in production)
let tokenStore = {};

/*
  1) Redirect user to Pinterest OAuth consent screen
  Visit: /auth to start
*/
app.get('/auth', (req, res) => {
  const clientId = process.env.PIN_CLIENT_ID;
  const redirectUri = process.env.PIN_REDIRECT_URI;
  const scopes = 'pins:read,boards:read';
  const url = `https://www.pinterest.com/oauth/?response_type=code&client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scopes)}`;
  res.redirect(url);
});

/*
  2) Callback endpoint - exchange code for access token
  Pinterest v5 token endpoint requires a POST - check Pinterest docs.
*/
app.get('/auth/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) return res.status(400).send('Missing code');

  try {
    const tokenRes = await axios.post('https://api.pinterest.com/v5/oauth/token', {
      grant_type: 'authorization_code',
      code,
      client_id: process.env.PIN_CLIENT_ID,
      client_secret: process.env.PIN_CLIENT_SECRET,
      redirect_uri: process.env.PIN_REDIRECT_URI
    });
    const data = tokenRes.data;
    // Store token temporarily - production: store in DB & encrypt
    tokenStore.access_token = data.access_token;
    tokenStore.expires_in = data.expires_in;
    return res.send('<h2>Auth success. Return to the app.</h2><p>You can close this window.</p>');
  } catch (err) {
    console.error(err.response?.data || err.message);
    return res.status(500).send('Token exchange failed. See server logs.');
  }
});

/*
  3) Fetch pin metadata (requires access token)
  GET /api/pin/:pinId
*/
app.get('/api/pin/:pinId', async (req, res) => {
  const pinId = req.params.pinId;
  const token = tokenStore.access_token || process.env.PIN_ACCESS_TOKEN;
  if (!token) return res.status(401).json({ error: 'No access token. Authenticate first.' });

  try {
    const r = await axios.get(`https://api.pinterest.com/v5/pins/${pinId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    res.json(r.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch pin' });
  }
});

/*
  4) Proxy & stream media to client
  GET /download-pin/:pinId
*/
app.get('/download-pin/:pinId', async (req, res) => {
  const pinId = req.params.pinId;
  const token = tokenStore.access_token || process.env.PIN_ACCESS_TOKEN;
  if (!token) return res.status(401).json({ error: 'No access token. Authenticate first.' });

  try {
    const meta = await axios.get(`https://api.pinterest.com/v5/pins/${pinId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    // NOTE: Response shape may differ. Adjust based on actual API response.
    const mediaUrl = meta.data?.media?.[0]?.images?.orig?.url || meta.data?.images?.orig?.url;
    if (!mediaUrl) return res.status(404).json({ error: 'Media URL not found' });

    const mediaResp = await axios.get(mediaUrl, { responseType: 'stream' });
    res.setHeader('Content-Type', mediaResp.headers['content-type'] || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="pin_${pinId}"`);
    mediaResp.data.pipe(res);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Download failed' });
  }
});

// Start server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
