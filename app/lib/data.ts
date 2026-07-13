import { siteConfig, type ScoreCategory } from "../config";

export type IssueStatus = "critical" | "warning" | "passed";
export type IssueImpact = "High" | "Medium" | "Low";

export type Category = {
  name: ScoreCategory;
  score: number;
  detail: string;
  checks: string[];
};

export type Issue = {
  id: string;
  status: IssueStatus;
  title: string;
  category: ScoreCategory;
  priority: "P1" | "P2" | "P3";
  impact: IssueImpact;
  explanation: string;
  why: string;
  fix: string;
  technical?: string;
  complexity?: "Quick Fix" | "Moderate Work" | "Advanced Work";
};

export type Audit = {
  id: string;
  url: string;
  finalUrl: string;
  date: string;
  duration: string;
  mode: "preliminary" | "live" | "demo";
  score: number;
  categories: Category[];
  issues: Issue[];
  summary: string;
};

const categoryDetails: Record<ScoreCategory, { detail: string; checks: string[] }> = {
  Performance: {
    detail: "Core Web Vitals, page weight and delivery",
    checks: [
      "First Contentful Paint",
      "Largest Contentful Paint",
      "Total Blocking Time",
      "Cumulative Layout Shift",
      "Speed Index",
      "Image optimisation",
      "Render-blocking resources",
      "Caching and compression",
      "JavaScript and CSS size",
    ],
  },
  SEO: {
    detail: "Search visibility and indexability",
    checks: [
      "Title tag",
      "Meta description",
      "Heading structure",
      "Canonical URL",
      "Robots meta",
      "Robots.txt",
      "Sitemap",
      "Open Graph and Twitter tags",
      "Image alt text",
      "Schema markup",
    ],
  },
  Accessibility: {
    detail: "Inclusive access and semantics",
    checks: [
      "Alt text",
      "Form labels",
      "Button names",
      "Heading order",
      "Colour contrast",
      "ARIA attributes",
      "Language attribute",
      "Keyboard warnings",
      "Landmark elements",
    ],
  },
  Security: {
    detail: "Limited automated security-header review",
    checks: [
      "HTTPS",
      "Mixed content",
      "Content Security Policy",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Strict-Transport-Security",
      "Permissions-Policy",
      "Cookie warnings",
    ],
  },
  "Mobile UX": {
    detail: "Small-screen usability and stability",
    checks: [
      "Viewport meta tag",
      "Mobile responsiveness",
      "Readable fonts",
      "Tap targets",
      "Navigation clarity",
      "Horizontal overflow",
      "Layout stability",
    ],
  },
  "Technical Health": {
    detail: "Foundational technical signals",
    checks: [
      "HTTP status",
      "Final URL",
      "Redirect chain",
      "HTML size",
      "DOM size",
      "Language declaration",
      "Favicon",
      "Web manifest",
      "Duplicate IDs",
      "Technology indicators",
    ],
  },
};

const issueTemplates: Issue[] = [
  {
    id: "perf-render-blocking",
    status: "critical",
    title: "Render-blocking resources delay first paint",
    category: "Performance",
    priority: "P1",
    impact: "High",
    explanation: "Important content can appear later because scripts or styles block rendering.",
    why: "Visitors may leave before the page feels responsive.",
    fix: "Defer non-critical scripts, remove unused CSS and inline only essential above-the-fold styles.",
    technical: "Review render-blocking CSS and JavaScript in a Lighthouse or PageSpeed trace.",
    complexity: "Advanced Work",
  },
  {
    id: "security-csp",
    status: "critical",
    title: "Content Security Policy is missing",
    category: "Security",
    priority: "P1",
    impact: "High",
    explanation: "A CSP helps limit where scripts, frames, images and styles can load from.",
    why: "It reduces risk if a third-party script or injected content behaves unexpectedly.",
    fix: "Add a measured Content-Security-Policy header and test it in report-only mode first.",
    technical: "This is a limited automated header check, not a complete security assessment.",
    complexity: "Advanced Work",
  },
  {
    id: "seo-description",
    status: "warning",
    title: "Meta description needs tighter copy",
    category: "SEO",
    priority: "P2",
    impact: "Medium",
    explanation: "The meta description should clearly explain the page benefit in search snippets.",
    why: "A weak or long description can reduce clarity before someone clicks.",
    fix: "Rewrite the description to roughly 140 to 160 characters with the primary benefit first.",
    complexity: "Quick Fix",
  },
  {
    id: "accessibility-alt",
    status: "warning",
    title: "Some images need better alt text",
    category: "Accessibility",
    priority: "P2",
    impact: "Medium",
    explanation: "Image alt text helps screen-reader users understand meaningful visuals.",
    why: "Important image content should not be available only visually.",
    fix: "Add concise contextual alt text. Use empty alt text only for decorative images.",
    complexity: "Moderate Work",
  },
  {
    id: "mobile-targets",
    status: "warning",
    title: "Tap targets may be too close",
    category: "Mobile UX",
    priority: "P2",
    impact: "Medium",
    explanation: "Closely spaced controls are harder to use on touch screens.",
    why: "Accidental taps create friction and reduce trust on mobile devices.",
    fix: "Use touch targets near 44 by 44 pixels and keep enough spacing between actions.",
    complexity: "Moderate Work",
  },
  {
    id: "technical-manifest",
    status: "warning",
    title: "Web manifest could improve installability",
    category: "Technical Health",
    priority: "P3",
    impact: "Low",
    explanation: "A manifest helps browsers understand app identity and install behaviour.",
    why: "It improves polish for sites that should feel app-like.",
    fix: "Add a valid web manifest with name, icons, theme colour and start URL.",
    complexity: "Quick Fix",
  },
  {
    id: "security-https",
    status: "passed",
    title: "HTTPS is enabled",
    category: "Security",
    priority: "P3",
    impact: "Low",
    explanation: "The website is served over an encrypted connection.",
    why: "HTTPS protects data in transit and is expected by browsers and search engines.",
    fix: "No action needed. Keep certificate renewal automated.",
    complexity: "Quick Fix",
  },
  {
    id: "mobile-viewport",
    status: "passed",
    title: "Responsive viewport is configured",
    category: "Mobile UX",
    priority: "P3",
    impact: "Low",
    explanation: "The page can adapt to different device widths.",
    why: "Responsive layout depends on a correct viewport declaration.",
    fix: "No action needed. Continue testing common breakpoints.",
    complexity: "Quick Fix",
  },
  {
    id: "seo-canonical",
    status: "passed",
    title: "Canonical URL is present",
    category: "SEO",
    priority: "P3",
    impact: "Low",
    explanation: "A canonical URL helps clarify the preferred page version.",
    why: "It reduces duplicate-content confusion for search engines.",
    fix: "No action needed. Keep canonical URLs self-referencing where appropriate.",
    complexity: "Quick Fix",
  },
];

export function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[a-z]+:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (!parsed.hostname.includes(".")) return null;
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    return parsed.href.replace(/\/$/, "");
  } catch {
    return null;
  }
}

export const normaliseUrl = normalizeUrl;

export function deterministicNumber(input: string, min: number, max: number, offset = 0): number {
  let seed = 2166136261 + offset;
  for (const char of input) {
    seed ^= char.charCodeAt(0);
    seed = Math.imul(seed, 16777619);
  }
  const range = max - min + 1;
  return min + (Math.abs(seed) % range);
}

export function scoreLabel(score: number): "Good" | "Needs Improvement" | "Poor" {
  if (score >= 80) return "Good";
  if (score >= 50) return "Needs Improvement";
  return "Poor";
}

export function weightedScore(categories: Category[]): number {
  const result = categories.reduce((sum, item) => sum + item.score * siteConfig.scoreWeights[item.name], 0);
  return Math.max(0, Math.min(100, Math.round(result)));
}

function scoresFor(url: string, preset?: "high" | "average" | "poor"): number[] {
  if (preset === "high") return [86, 91, 88, 82, 87, 84];
  if (preset === "average") return [58, 74, 67, 62, 71, 66];
  if (preset === "poor") return [31, 44, 39, 36, 48, 42];
  const base = deterministicNumber(url, 42, 92);
  return [
    Math.max(20, Math.min(100, base + deterministicNumber(url, -14, 8, 1))),
    Math.max(20, Math.min(100, base + deterministicNumber(url, -8, 12, 2))),
    Math.max(20, Math.min(100, base + deterministicNumber(url, -12, 10, 3))),
    Math.max(20, Math.min(100, base + deterministicNumber(url, -10, 10, 4))),
    Math.max(20, Math.min(100, base + deterministicNumber(url, -9, 11, 5))),
    Math.max(20, Math.min(100, base + deterministicNumber(url, -10, 9, 6))),
  ];
}

export function buildPreliminaryAudit(rawUrl: string, preset?: "high" | "average" | "poor"): Audit {
  const url = normalizeUrl(rawUrl) ?? "https://example.com";
  const names = Object.keys(siteConfig.scoreWeights) as ScoreCategory[];
  const categories = names.map((name, index) => ({
    name,
    score: scoresFor(url, preset)[index],
    detail: categoryDetails[name].detail,
    checks: categoryDetails[name].checks,
  }));
  const score = weightedScore(categories);
  const selectedIssues =
    score >= 80
      ? issueTemplates.filter((issue) => issue.status !== "critical")
      : score >= 50
        ? issueTemplates
        : issueTemplates.map((issue) =>
            issue.status === "passed" && issue.category !== "Security"
              ? { ...issue, status: "warning" as const, priority: "P2" as const, title: issue.title.replace(" is ", " needs ") }
              : issue,
          );
  const now = new Date();
  return {
    id: `NX-${deterministicNumber(url, 100000, 999999).toString(16).toUpperCase()}`,
    url,
    finalUrl: url,
    date: now.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
    duration: `${deterministicNumber(url, 24, 58)} sec`,
    mode: "preliminary",
    score,
    categories,
    issues: selectedIssues,
    summary:
      score >= 80
        ? "The website has a strong foundation. Focus on polishing speed, accessibility details and trust signals."
        : score >= 50
          ? "The website is usable but has important improvements across speed, search clarity and technical trust signals."
          : "The website needs focused technical cleanup before larger marketing work will perform reliably.",
  };
}

export const buildDemoAudit = buildPreliminaryAudit;

export const samples: Audit[] = [
  buildPreliminaryAudit("https://northstar.example", "high"),
  buildPreliminaryAudit("https://willow-labs.example", "average"),
  buildPreliminaryAudit("https://orbit-market.example", "poor"),
];
