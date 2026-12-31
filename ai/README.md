# Kanjoos AI

A small free helper that lets the app talk to an open AI model on Cloudflare. It stores and logs nothing. The free plan needs no card. When the day's free amount is used up, the app answers by itself until the next day.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/awaisiqbal7424/kanjoos/tree/main/ai)

After it is deployed:
1. Copy its address (it ends in `workers.dev`) into `docs/ai.js`.
2. Add the same address to `connect-src` in `docs/index.html`.
3. Change `V` in `docs/sw.js`.
4. For Android, put the INTERNET permission back in the manifest.

The app checks every reply: a reply with a money figure it does not know is dropped, and it only records amounts the person really typed.
