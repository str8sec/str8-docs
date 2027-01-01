# str8-docs (`docs.str8sec.id`)

Official documentation site for [str8](https://github.com/str8sec/str8), built with [Astro Starlight](https://starlight.astro.build/) and deployed as Cloudflare Workers Static Assets via the `cf` CLI.

## Local development

```bash
npm install
npm run dev
```

## Build & check

```bash
npm run check
npm run build
```

## Deploy to Cloudflare Workers (`docs.str8sec.id`)

```bash
# Preview/validate without uploading
npx cf deploy ./dist --dry-run

# Deploy live
npm run deploy
```
