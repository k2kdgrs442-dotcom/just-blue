# JUST BLUE project guide

JUST BLUE uses React and TanStack Start with file-based routing. Netlify deploys its server routes and React pages through the TanStack Start Vite plugin.

- `src/routes/index.tsx`, `categories.tsx`, and `materials.$id.tsx` define the public experience. Keep URL search state for shareable catalog filters.
- `src/routes/admin.tsx` is the owner workspace. `api.owner.ts` checks Netlify Identity's server-controlled `admin` role before reading or writing any editor data.
- `src/features/library/model.ts` defines the category, subcategory, and type hierarchy. `samples.ts` defines the built-in prototype materials. `presentation.tsx` contains shared visual components, and `telegram.tsx` handles Telegram-specific behavior.
- `src/features/library/storage.server.ts` is the server-only persistence layer. Netlify Database stores separate draft and published snapshots. Publishing promotes the current edit and preserves the first publication date. Revisions stored in Netlify Blobs are available through the media API when referenced by a published snapshot or an authenticated owner’s draft.
- `db/schema.ts` defines the database schema. Generate a new migration in `netlify/database/migrations` after changing it with `pnpm exec drizzle-kit generate --name <change_name>`.
- `public/img` and `public/media` contain starter artwork and playable files. Local artwork references use the Netlify Image CDN at display sizes. Keep uploaded content separate from these files.
- `src/styles.css` contains the responsive styles, including the sky-blue palette, typography, breakpoints, and masonry cards.

Use TypeScript and validate owner writes on the server. Keep the public library account-free and the owner session on Netlify Identity. Scope client-side preview state to the editor and keep durable state in Netlify Database or Netlify Blobs.
