# Cloud backend deployment checklist

The Worker in `cloudflare/worker.js` is a prototype backend. Do not expose it publicly without configuring both the origin allow-list and the private access token.

## 1. Create the Worker

1. Sign in to Cloudflare.
2. Open **Workers & Pages** and create a Worker.
3. Deploy a new Worker, then replace its starter code with the complete contents of `cloudflare/worker.js`.
4. Deploy and copy the Worker URL (for example, the `workers.dev` address).

## 2. Configure required settings

In the Worker settings, add:

- **Environment variable** `ALLOWED_ORIGINS`: the exact HTTPS origin of the hosted LiberLive HUD website. Do not include a page path or trailing slash.
- **Secret** `APP_ACCESS_TOKEN`: create a long random value and store it as a Cloudflare secret, not a plain-text variable.

The app sends this token as a Bearer credential. The AI Song Lab keeps it in session storage for the current browser tab/session and does not write it into the repository. Never send the token in chat or commit it to GitHub.

If using Wrangler instead of the dashboard, set the origin variable in the Worker environment and run `wrangler secret put APP_ACCESS_TOKEN` before deployment.

## 3. Connect the AI Song Lab

1. Open the hosted `ai-lab.html` page.
2. Paste the Worker URL and save it.
3. Enter the access token and select **Use token for this session**.
4. Search for a recording and upload an audio file you own or are authorised to submit.

## Security and prototype limits

- The Worker rejects requests without the configured token and rejects browser origins outside the allow-list.
- CORS is not authentication by itself; the Bearer token is required.
- This is still a single-user prototype. Add stronger identity, per-user quotas, abuse monitoring, file validation, retention/deletion controls and provider terms review before inviting other users.
- Magic Chords job IDs are capability tokens. Keep them private.
- The current backend does not store uploaded audio itself, but forwards it to the analysis provider. Review that provider's current privacy policy and terms before uploading sensitive or commercially restricted recordings.
- Do not use the metadata search result as an audio source. It identifies a recording only.
