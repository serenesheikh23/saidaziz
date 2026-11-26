# Event Photography Planning Guide PDF

**Do not generate a fake guide.** This directory is a placeholder for the PDF that Said Aziz must supply.

## Instructions

1. Place the final PDF at `public/guides/event-planning-guide.pdf`
2. The file name must be exactly `event-planning-guide.pdf`
3. The guide should be a valuable resource for event planners in Metro Vancouver

## Until the PDF is live

- The `/guide` page will be hidden from production and excluded from the sitemap
- The footer link to the guide will not appear
- Said must supply the PDF before the guide can be made public

## Adding the guide to production

Once the PDF file exists at `public/guides/event-planning-guide.pdf`:

1. Remove the `hidden` condition from `src/app/guide/page.tsx`
2. Remove or update the placeholder notice in the guide page
3. Add the footer link in `src/components/Footer.tsx` (or equivalent)
4. Re-deploy to Vercel