# JUST BLUE

JUST BLUE is a React and TanStack Start archive of blue photography, video, GIFs, writing, and music. It runs as a browser site and uses Telegram’s Web App SDK for Mini App navigation, Telegram post links, and supported downloads. The starter collection contains twenty materials, with four per category.

## Local development

Use Node.js 22.13+ or 24+, pnpm, and the Netlify CLI.

```sh
pnpm install
netlify dev --port 8889
```

Open http://localhost:8889. Netlify Dev supplies the local Image CDN, Blobs, and TanStack server-route integration. For a fresh local database, open another terminal in the project root and apply the migration to the local database.

```sh
env -u NETLIFY_DB_URL netlify db migrations apply
```

The deployed site uses Netlify Database with Drizzle for catalog entries and Netlify Blobs for uploaded files. It serves the starter collection while the database is unavailable. Deployed Netlify Identity is required to exercise owner sign-in end to end.

## Owner workspace

Open `/admin` with an invited Netlify Identity account that has the `admin` role. To manage Identity in Netlify, open Manage and search for ‘Identity’. Invite the owner, accept the invitation, and assign the account the `admin` role. Public browsing uses no visitor account.

The owner can create and edit materials, choose category-dependent metadata, attach media, preview changes, save drafts, and publish. Uploads accept up to 4 MB total per save. Larger media can use a direct HTTPS URL. Add a real Telegram post URL to enable its button on the material page.

## Telegram Mini App

In BotFather, configure a bot’s Main Mini App or menu button with the deployed HTTPS URL. Use a publicly accessible deployment so Telegram visitors can open it. The application does not require a bot token. Open the Mini App through the bot to check Telegram-native navigation, downloads, and post links.
