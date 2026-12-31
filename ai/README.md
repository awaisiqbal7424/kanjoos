# Kanjoos AI

A small free helper that lets the app talk to an open AI model on Cloudflare. It stores and logs nothing. The free plan needs no card. When the day's free amount is used up, the app answers by itself until the next day.

To deploy: in Cloudflare open the `kanjoos-ai` Worker, Settings, Build, and connect the `awaisiqbal7424/kanjoos` repository, branch `main`. Leave the root directory as `/` and the deploy command as `npx wrangler deploy`. Its settings are in `wrangler.jsonc` at the top of this repository. Every push then updates it.

After it is deployed:
1. Copy its address (it ends in `workers.dev`) into `docs/ai.js`.
2. Add the same address to `connect-src` in `docs/index.html`.
3. Change `V` in `docs/sw.js`.
4. For Android, put the INTERNET permission back in the manifest.

The app checks every reply: a reply with a money figure it does not know is dropped, and it only records amounts the person really typed.

## Login

`src/account.js` checks the Google login and keeps each person's records in their own Durable Object, created by the `migrations` in `wrangler.jsonc`. Nothing needs to be set up in Cloudflare. There are no secret keys. To switch login on, make a Google OAuth client ID (Web application, redirect address `https://kanjoosai.pages.dev/`) and put the same ID in `GOOGLE` in `src/account.js` and in `docs/ai.js`, then raise `V` in `docs/sw.js`.
