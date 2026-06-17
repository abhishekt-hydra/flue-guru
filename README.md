# flue-guru

A first Flue agent that listens to GitHub issue webhooks and posts a triage comment.

## Setup

```sh
npm install
cp .env.example .env
```

Fill `.env` yourself:

- `OPENROUTER_API_KEY` for `openrouter/moonshotai/kimi-k2.6`
- `GITHUB_WEBHOOK_SECRET` matching your GitHub webhook secret
- `GITHUB_TOKEN` with permission to read issues and create issue comments

## Run locally

```sh
npm run dev
```

Flue dev serves Node locally on port `3583`.

For GitHub webhook testing, expose the server with a tunnel and configure the webhook URL as:

```text
https://<your-public-host>/channels/github/webhook
```

Use content type `application/json`, set the webhook secret, and subscribe to the **Issues** event.

## Build and run

```sh
npm run build
set -a; source .env; set +a
npm start
```

The built Node server listens on port `3000` by default, or `PORT` if set.
