import { buildPreliminaryAudit, normalizeUrl, weightedScore, type Audit, type Category } from "../../lib/data";

type LighthouseCategory = { score?: number | null };
type PageSpeedResponse = {
  lighthouseResult?: {
    finalUrl?: string;
    fetchTime?: string;
    categories?: {
      performance?: LighthouseCategory;
      seo?: LighthouseCategory;
      accessibility?: LighthouseCategory;
      "best-practices"?: LighthouseCategory;
    };
  };
};

const toScore = (value: number | null | undefined, fallback: number) =>
  typeof value === "number" ? Math.round(value * 100) : fallback;

function normalisePageSpeedAudit(url: string, data: PageSpeedResponse, started: number): Audit {
  const fallback = buildPreliminaryAudit(url);
  const lighthouse = data.lighthouseResult;
  const categories = fallback.categories.map((category): Category => {
    if (category.name === "Performance") {
      return { ...category, score: toScore(lighthouse?.categories?.performance?.score, category.score) };
    }
    if (category.name === "SEO") {
      return { ...category, score: toScore(lighthouse?.categories?.seo?.score, category.score) };
    }
    if (category.name === "Accessibility") {
      return { ...category, score: toScore(lighthouse?.categories?.accessibility?.score, category.score) };
    }
    if (category.name === "Security") {
      return {
        ...category,
        detail: "Automated security-header and transport checks",
        score: toScore(lighthouse?.categories?.["best-practices"]?.score, category.score),
      };
    }
    return category;
  });

  const liveAudit: Audit = {
    ...fallback,
    finalUrl: lighthouse?.finalUrl ?? fallback.finalUrl,
    date: lighthouse?.fetchTime
      ? new Date(lighthouse.fetchTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
      : fallback.date,
    duration: `${Math.max(1, Math.round((Date.now() - started) / 1000))} sec`,
    mode: "live",
    categories,
    score: weightedScore(categories),
    summary:
      "Live PageSpeed data was received server-side and combined with SiteLens recommendation templates for a practical improvement report.",
  };
  return liveAudit;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { url?: string };
    const url = normalizeUrl(body.url ?? "");

    if (!url) {
      return Response.json({ error: "Enter a valid HTTP or HTTPS website URL." }, { status: 400 });
    }

    const key = process.env.PAGESPEED_API_KEY;

    if (!key) {
      return Response.json({
        mode: "preliminary",
        message: "PAGESPEED_API_KEY is not configured. Returning preliminary automated analysis.",
        audit: buildPreliminaryAudit(url),
      });
    }

    const started = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
    endpoint.searchParams.set("url", url);
    endpoint.searchParams.set("strategy", "mobile");
    endpoint.searchParams.append("category", "performance");
    endpoint.searchParams.append("category", "seo");
    endpoint.searchParams.append("category", "accessibility");
    endpoint.searchParams.append("category", "best-practices");
    endpoint.searchParams.set("key", key);

    try {
      const response = await fetch(endpoint, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.status === 429) {
        return Response.json({
          mode: "preliminary",
          message: "PageSpeed rate limit reached. Returning preliminary automated analysis instead.",
          audit: buildPreliminaryAudit(url),
        });
      }

      if (!response.ok) {
        return Response.json({
          mode: "preliminary",
          message: "PageSpeed could not complete the audit. Returning preliminary automated analysis instead.",
          audit: buildPreliminaryAudit(url),
        });
      }

      const data = (await response.json()) as PageSpeedResponse;
      return Response.json({
        mode: "live",
        message: "Live PageSpeed Insights data was processed server-side.",
        audit: normalisePageSpeedAudit(url, data, started),
      });
    } catch {
      clearTimeout(timeout);
      return Response.json({
        mode: "preliminary",
        message: "Live audit timed out or failed. Returning preliminary automated analysis instead.",
        audit: buildPreliminaryAudit(url),
      });
    }
  } catch {
    return Response.json({ error: "The audit request could not be processed." }, { status: 500 });
  }
}
