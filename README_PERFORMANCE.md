# Performance and Lighthouse

## Running Lighthouse

1. Build and serve the production site:

   ```bash
   npm run build
   npm run start
   ```

2. Open the site in Chrome.
3. Open DevTools, then press `Cmd+Shift+P` and run **"Lighthouse: Run a report"**, or use the **Lighthouse** tab in DevTools.
4. Test both mobile and desktop. Start with the mobile report.

## Target scores

| Page | Performance | Accessibility |
| --- | --- | --- |
| `/` | >90 | >90 |
| `/portfolio` | >90 | >90 |
| `/photo/[slug]` | >90 | >90 |
| `/collection/[slug]` | >90 | >90 |

## Notes

- Localhost scores differ from production. Fonts, image delivery, caching and cold starts can all change the result.
- For the most representative report, test the deployed production URL rather than the local development server.
- Actual Lighthouse verification must be run by the user in a real browser — this environment has no browser.
