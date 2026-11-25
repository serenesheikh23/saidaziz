# Ghadir Shaar Photography

## About

A photography portfolio and print shop for Ghadir Shaar. The public site includes a home page, portfolio, collections, photo detail pages with purchase options, a full-screen viewer, an about page, contact and custom-order forms, and policies. A private admin area handles photos, collections, site settings, and publishing to GitHub.

## Tech stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- TypeScript
- jose (admin session tokens)
- bcryptjs (password hashing)
- zod (content and form validation)
- sharp (image resizing and thumbnails)
- framer-motion (page and viewer motion)
- resend (transactional email for contact and custom-order forms)

## Run locally

```bash
git clone <repository-url>
cd web
npm install
cp .env.example .env.local
npm run admin:hash
```

Paste the generated hash into `ADMIN_PASSWORD_HASH` in `.env.local`. Set `ADMIN_EMAIL` and a strong `SESSION_SECRET` (at least 32 characters) as well, then start the site:

```bash
npm run dev
```

The site runs at [http://localhost:3000](http://localhost:3000). The admin login is at `/admin/login`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `ADMIN_EMAIL` | Email address used to sign in to the admin. |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the admin password, generated with `npm run admin:hash`. |
| `SESSION_SECRET` | Secret used to sign admin session tokens; at least 32 characters. |
| `GITHUB_TOKEN` | Fine-grained GitHub token used to commit content in production. Leave empty in local development to write to the filesystem. |
| `GITHUB_OWNER` | GitHub account or organisation that owns the content repository. |
| `GITHUB_REPO` | Repository where content and uploaded images are stored. |
| `GITHUB_BRANCH` | Branch to commit to, usually `main`. |
| `RESEND_API_KEY` | Resend API key for contact and custom-order emails. Optional in development. |
| `RESEND_FROM_EMAIL` | Verified sender address, for example `Ghadir Shaar <hello@yourdomain.com>`. Defaults to the Resend onboarding address when unset. |
| `CONTACT_EMAIL` | Recipient for form submissions. Falls back to the contact email in site settings. |
| `NEXT_PUBLIC_GA_ID` | Google Analytics measurement ID. Analytics is disabled when empty. |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used for metadata, sitemap, and robots. Use the production URL when deployed. |
| `NEXT_PUBLIC_WATERMARK` | Set to `false` to hide the photo watermark overlay. Any other value keeps it visible. |

`RESEND_FROM_EMAIL` and `NEXT_PUBLIC_WATERMARK` are optional and can be added to `.env.local` or the host environment when needed.

## How saving works

In local development, saving a photo, collection, or site setting writes directly to the files in `content/` and `public/photos/`. Uploaded images are resized and stored locally.

In production, set `GITHUB_TOKEN`, `GITHUB_OWNER`, and `GITHUB_REPO`. Saves then use the GitHub Git Data API to create one atomic commit containing the JSON changes and any image uploads or deletions. The host watches the repository and rebuilds the site, usually within 1–2 minutes. The production filesystem is never written to.

## Creating the GitHub token

1. Sign in to GitHub and open **Settings**.
2. Go to **Developer settings** → **Personal access tokens** → **Fine-grained tokens**.
3. Choose **Generate new token**.
4. Set a name and expiry that suit the project.
5. Under **Repository access**, choose **Only select repositories** and select this content repository.
6. Under **Repository permissions**, set **Contents** to **Read and write**.
7. Generate the token and copy it into `GITHUB_TOKEN`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run build` | Create a production build. |
| `npm run lint` | Run ESLint. |
| `npm run admin:hash` | Generate a bcrypt hash for the admin password. |
| `npm run content:check` | Validate the content JSON files. |
| `npm run placeholders:generate` | Regenerate the placeholder images used in the sample content. |

## Deploy

Hosting is agnostic. Any host that supports Next.js server routes and the Node.js runtime can run this project. Set every environment variable from `.env.example` in the host, including `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, and `GITHUB_BRANCH`, plus the optional email, analytics, site URL, and watermark variables as needed. The host must be configured to rebuild when the content repository changes.
