# Nexora SiteLens

Nexora SiteLens is a Nexora Digital product for reviewing website health across SEO, performance, accessibility, security-header signals, mobile usability and technical health.

Tagline: **Audit your website. Find issues. Improve performance.**

## Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Standard Next API routes for Vercel
- Browser localStorage for local report history

The project no longer requires Vinext, Vite, Wrangler, Cloudflare Workers, D1, R2 or the custom Sites runtime to run locally or deploy to Vercel.

## Requirements

Use Node.js 20 or newer. The repository includes `.nvmrc` with:

```txt
20
```

## Local Development

```bash
npm install
npm run dev
```

Local URL:

```txt
http://localhost:3001
```

## Environment Variables

Create `.env.local` when needed:

```env
PAGESPEED_API_KEY=
NEXT_PUBLIC_NEXORA_URL=https://nexora-digital-growth.vercel.app
NEXT_PUBLIC_NEXORA_EMAIL=pushkarbusiness05@gmail.com
NEXT_PUBLIC_NEXORA_PHONE=
NEXT_PUBLIC_NEXORA_WHATSAPP=
NEXT_PUBLIC_CONSULTATION_URL=https://nexora-digital-growth.vercel.app/contact.html
NEXT_PUBLIC_LEAD_FORM_ENDPOINT=
```

`PAGESPEED_API_KEY` is optional. Without it, SiteLens runs deterministic preliminary analysis and clearly labels reports as preliminary analysis.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Pages

- Home
- Audit Progress
- Audit Results
- Audit History
- Compare Reports
- How It Works
- About
- Privacy Policy
- Terms and Conditions
- Custom 404 page

## Preliminary Analysis

Preliminary analysis works without an API key. It uses the entered URL as a deterministic seed, so the same domain produces stable automated findings. Some findings may be estimated when external measurement services are unavailable, so critical decisions should be confirmed with a detailed professional review.

## Live Mode

When `PAGESPEED_API_KEY` is set, `/api/audit` calls Google PageSpeed Insights from the server, uses a timeout, handles rate limits and API failures, then safely falls back to preliminary analysis if the provider cannot respond.

The API key is never exposed to client code.

## Export

Report export uses the browser print flow. Choose **Save as PDF** in the print dialog for a stable branded PDF.

## Security Scope

SiteLens performs automated security-header and transport checks. This automated report does not replace a professional security assessment or penetration test.

## Nexora Digital Connection

The Nexora Digital website should link to the deployed SiteLens URL through:

```env
NEXT_PUBLIC_SITE_AUDIT_URL=https://THE-AUDIT-DEPLOYMENT.vercel.app
```

Do not hardcode the final production URL before the Vercel deployment exists.
