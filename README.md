# Default Alive Calculator

> **Moved.** The calculator now lives at https://santiagoaceves.com/default-alive/ and its
> source in [Santiagoac/santiagoac](https://github.com/Santiagoac/santiagoac/tree/main/landings/default-alive).
> This repo only redirects default-alive.santiagoaceves.com there (`netlify.toml`).
> The code below is kept for history; changes go to the new location.

https://default-alive.santiagoaceves.com · English: `/en/`

Tells a startup whether it is *default alive*: with its current expenses and
growth, does it reach break-even before the cash runs out? Based on Paul
Graham's essay "Default Alive or Default Dead?".

## Structure

| Path | What |
|---|---|
| `src/model.ts` | The calculation (`simulate`). Tested in `src/model.test.ts`. |
| `src/App.tsx` | Inputs, verdict, the three numbers. The scenario lives in the URL. |
| `src/CashChart.tsx` | Cash month by month. Desktop only; mobile shows the numbers. |
| `src/i18n.ts` | UI text. The language comes from `<html lang>`. |
| `index.html`, `en/index.html` | One page per language: static explainer + FAQ (for search), metadata, JSON-LD. Keep both in sync. |
| `public/` | Favicon, share images (`og-es.png`, `og-en.png`, 1200×630), `robots.txt`, `sitemap.xml`. |

## Commands

```bash
npm run dev      # local
npm test         # model tests
npm run lint
npm run build    # type-check + build to dist/
```
