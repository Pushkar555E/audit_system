# Nexora SiteLens

SiteLens is a production-ready website audit experience for Nexora Digital. It turns performance, SEO, security, accessibility, mobile UX and technical checks into an executive report with ranked recommendations.

## Included

- URL normalization and validation, animated audit progress, useful error states
- Six scored audit categories, critical/warning/passed issue filters and executive summary
- Print/PDF workflow, copyable summary and share-link action
- Device-local audit history with search, sorting, delete and rerun controls
- Three realistic fictional sample audits spanning strong, average and poor results
- Responsive light/dark themes, accessible controls and print-specific styling
- Dedicated Home, Progress, Results, History, How It Works, About, Privacy, Terms and 404 pages
- Demo/live-mode API boundary and editable consultation copy in `app/lib/data.ts`

## Stack

Next.js-compatible Vinext, React 19, TypeScript, Tailwind CSS 4 and Cloudflare Workers via the Sites Vite plugin.

## Development

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
npm run build
```

## Environment

Create `.env.local` for server-only values:

```env
PAGESPEED_API_KEY=
```

With no key, every product flow works using clearly labelled sample data. Keys are read only in server routes; never prefix private values with `NEXT_PUBLIC_`.

## Live audit integration

`app/api/audit/route.ts` is the server-side integration boundary. Replace its integration-ready response with PageSpeed Insights, Lighthouse/CrUX, HTML parsing and security-header checks. Normalize each provider response to the `Audit`, `Category` and `Issue` interfaces in `app/lib/data.ts`. Add timeouts, provider-specific retry policy and rate limits before public launch.

## Structure

- `app/components` — reusable product UI
- `app/lib` — typed audit data, configuration and URL validation
- `app/api/audit` — server-only live audit boundary
- `app/*/page.tsx` — metadata-bearing routes
- `public` — static assets
- `.openai/hosting.json` — Sites deployment configuration

## Deployment

For Sites, build and deploy with the Sites workflow. For Vercel, import the repository, set `PAGESPEED_API_KEY` in Project Settings, and deploy with the default Next.js build settings. Verify any live scanning runtime supports the chosen browser or external API approach.

## Future improvements

- Persist reports in a hosted database and create true public report IDs
- Add authenticated workspaces, scheduled scans and regression alerts
- Integrate PageSpeed Insights, CrUX and a security-header provider
- Add branded PDF generation on the server and richer report comparisons
