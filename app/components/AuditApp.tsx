"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { siteConfig } from "../config";
import {
  Audit,
  IssueImpact,
  IssueStatus,
  normalizeUrl,
  samples,
  scoreLabel,
} from "../lib/data";

type View = "home" | "progress" | "results" | "history" | "compare" | "how" | "about" | "privacy" | "terms" | "notfound";

const storageKey = "nexora-sitelens-history";
const currentKey = "nexora-sitelens-current";
const requestedUrlKey = "nexora-sitelens-url";
const categories = ["Performance", "SEO", "Accessibility", "Security", "Mobile UX", "Technical Health"] as const;
const categoryIcons: Record<string, string> = {
  Performance: "PF",
  SEO: "SEO",
  Accessibility: "AX",
  Security: "SC",
  "Mobile UX": "UX",
  "Technical Health": "TH",
};

function readHistory(): Audit[] {
  if (typeof window === "undefined") return samples;
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as Audit[]) : samples;
  } catch {
    return samples;
  }
}

function writeHistory(items: Audit[]) {
  localStorage.setItem(storageKey, JSON.stringify(items));
}

function saveAudit(audit: Audit) {
  const next = [audit, ...readHistory().filter((item) => item.id !== audit.id)].slice(0, 30);
  writeHistory(next);
}

function useHydratedTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("sitelens-theme") === "dark";
    document.documentElement.dataset.theme = saved ? "dark" : "light";
    window.requestAnimationFrame(() => setDark(saved));
  }, []);
  return { dark, setDark };
}

function Header() {
  const { dark, setDark } = useHydratedTheme();
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("sitelens-theme", next ? "dark" : "light");
  }
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Nexora SiteLens home">
        <span className="brandmark">N</span>
        <span>
          NEXORA <b>SiteLens</b>
        </span>
      </Link>
      <nav aria-label="Primary navigation">
        <Link href="/history">History</Link>
        <Link href="/compare">Compare</Link>
        <Link href="/how-it-works">How it works</Link>
        <Link href="/about">About</Link>
      </nav>
      <div className="head-actions">
        <span className="demo">{siteConfig.demoMode ? "Demo mode" : "Live mode"}</span>
        <button className="theme-toggle" type="button" aria-label="Switch colour theme" onClick={toggleTheme}>
          {dark ? "Light" : "Dark"}
        </button>
        <Link className="button small" href="/#audit">
          New audit
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer>
      <div className="brand">
        <span className="brandmark">N</span>
        <span>
          NEXORA <b>SiteLens</b>
        </span>
      </div>
      <p>{siteConfig.tagline}</p>
      <div>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <a href={siteConfig.socialLinks.instagram} target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
        <span>© 2026 {siteConfig.companyName}</span>
      </div>
    </footer>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function Score({ value, size = "md" }: { value: number; size?: "sm" | "md" | "lg" }) {
  const tone = value >= 80 ? "good" : value >= 50 ? "warn" : "bad";
  return (
    <div
      className={`score ${size} ${tone}`}
      role="img"
      aria-label={`Score ${value} out of 100, ${scoreLabel(value)}`}
      style={{ "--score": `${value * 3.6}deg` } as React.CSSProperties}
    >
      <div>
        <strong>{value}</strong>
        <span>/100</span>
      </div>
    </div>
  );
}

function Home() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function startAudit() {
    if (busy) return;
    const normalized = normalizeUrl(url);
    if (!normalized) {
      setError("Enter a valid public website address. Only HTTP and HTTPS URLs are supported.");
      return;
    }
    setBusy(true);
    sessionStorage.setItem(requestedUrlKey, normalized);
    window.location.href = "/audit-progress";
  }

  return (
    <Shell>
      <section className="hero">
        <div className="eyebrow">
          <span>{siteConfig.productName}</span>
          <i />
          <span>A Nexora Digital Product</span>
        </div>
        <h1>
          Audit Your Website <em>in Minutes</em>
        </h1>
        <p className="lede">
          Analyse SEO, performance, accessibility, security, mobile usability and technical health with clear,
          actionable recommendations.
        </p>
        <div id="audit" className="auditbox">
          <label htmlFor="url">Website address</label>
          <div className="urlrow">
            <span aria-hidden="true">URL</span>
            <input
              id="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => event.key === "Enter" && startAudit()}
              placeholder="https://example.com"
              autoComplete="url"
            />
            <button disabled={busy} onClick={startAudit}>
              {busy ? "Starting..." : "Run Free Audit"}
            </button>
          </div>
          {error && (
            <p className="formerror" role="alert">
              {error}
            </p>
          )}
          <div className="trust">
            <span>No sign-up required</span>
            <span>Works without an API key</span>
            <span>History stays in this browser</span>
          </div>
        </div>
        <div className="reportactions center">
          <Link className="button secondary" href="/results">
            View Demo Report
          </Link>
        </div>
      </section>

      <section className="categories">
        <div className="sectionhead">
          <span>One audit. The full picture.</span>
          <h2>Six signals that shape website health.</h2>
          <p>Weighted scoring, practical issue explanations and next steps a business owner can understand.</p>
        </div>
        <div className="catgrid">
          {categories.map((name, index) => (
            <article key={name}>
              <span className="num">0{index + 1}</span>
              <i className="caticon" aria-hidden="true">
                {categoryIcons[name]}
              </i>
              <h3>{name}</h3>
              <p>{samples[0].categories[index].detail}. Includes checks for {samples[0].categories[index].checks.slice(0, 4).join(", ")}.</p>
              <Link href="/how-it-works">Explore checks</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="prosegrid">
        <article>
          <h2>Validate</h2>
          <p>SiteLens trims the URL, adds HTTPS when needed and blocks unsupported protocols before the audit starts.</p>
        </article>
        <article>
          <h2>Analyse</h2>
          <p>A finite progress flow checks performance, SEO, accessibility, security, mobile UX and technical health.</p>
        </article>
        <article>
          <h2>Improve</h2>
          <p>The report ranks critical issues, warnings and passed checks with fixes that can become a real action plan.</p>
        </article>
      </section>

      <section className="cta">
        <div>
          <span className="eyebrow">Consultation CTA</span>
          <h2>{siteConfig.consultation.title}</h2>
          <p>{siteConfig.consultation.description}</p>
        </div>
        <a className="button light" href={siteConfig.consultation.href}>
          {siteConfig.consultation.label}
        </a>
      </section>

      <section className="prosegrid faq">
        <article>
          <h2>Does demo mode scan a live site?</h2>
          <p>No. It generates consistent sample findings from the entered domain and labels the report clearly.</p>
        </article>
        <article>
          <h2>Is the security score a guarantee?</h2>
          <p>No. It is a limited automated review of observable transport and header signals.</p>
        </article>
        <article>
          <h2>Can I save a PDF?</h2>
          <p>Yes. Use the report print action and choose Save as PDF for a stable branded export.</p>
        </article>
      </section>
    </Shell>
  );
}

function Progress() {
  const stages = [
    "Validating URL",
    "Connecting to website",
    "Analysing performance",
    "Checking SEO",
    "Reviewing accessibility",
    "Inspecting security headers",
    "Evaluating mobile usability",
    "Calculating final score",
    "Preparing report",
  ];
  const [stage, setStage] = useState(0);
  const [failed, setFailed] = useState("");
  const [auditUrl, setAuditUrl] = useState(samples[0].url);

  useEffect(() => {
    const requested = sessionStorage.getItem(requestedUrlKey) || samples[0].url;
    const normalized = normalizeUrl(requested);
    if (!normalized) {
      window.requestAnimationFrame(() => {
        setFailed("The website URL is invalid. Return home and enter a valid HTTP or HTTPS address.");
      });
      return;
    }
    window.requestAnimationFrame(() => setAuditUrl(normalized));
    let cancelled = false;
    const tick = window.setInterval(() => {
      setStage((current) => Math.min(current + 1, stages.length - 1));
    }, 420);
    const finish = window.setTimeout(() => {
      if (cancelled) return;
      window.clearInterval(tick);
      void fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      })
        .then(async (response) => {
          if (!response.ok) throw new Error("Audit failed");
          return (await response.json()) as { audit: Audit };
        })
        .then(({ audit }) => {
          if (cancelled) return;
          sessionStorage.setItem(currentKey, JSON.stringify(audit));
          saveAudit(audit);
          window.location.href = "/results";
        })
        .catch(() => {
          if (!cancelled) setFailed("The audit provider could not respond. Please try again.");
        });
    }, stages.length * 430 + 650);
    const timeout = window.setTimeout(() => {
      cancelled = true;
      window.clearInterval(tick);
      window.clearTimeout(finish);
      setFailed("The audit timed out. The website may be inaccessible or the provider may be rate-limited.");
    }, siteConfig.auditTimeoutMs);
    return () => {
      cancelled = true;
      window.clearInterval(tick);
      window.clearTimeout(finish);
      window.clearTimeout(timeout);
    };
  }, [stages.length]);

  if (failed) {
    return (
      <Shell>
        <section className="progresspage">
          <span className="eyebrow">Audit interrupted</span>
          <h1>We could not finish this audit.</h1>
          <p>{failed}</p>
          <div className="reportactions center">
            <button onClick={() => window.location.reload()}>Retry audit</button>
            <Link className="button secondary" href="/">
              Return home
            </Link>
          </div>
        </section>
      </Shell>
    );
  }

  const percent = Math.round(((stage + 1) / stages.length) * 100);
  return (
    <Shell>
      <section className="progresspage">
        <div className="radar">
          <div>
            {percent}
            <span>%</span>
          </div>
        </div>
        <span className="eyebrow">Audit in progress</span>
        <h1>{stages[stage]}</h1>
        <p>
          Auditing <b>{auditUrl}</b>. This progress flow is finite and will finish automatically.
        </p>
        <div className="progressbar">
          <i style={{ width: `${percent}%` }} />
        </div>
        <div className="steplist">
          {stages.map((label, index) => (
            <div className={index < stage ? "done" : index === stage ? "active" : ""} key={label}>
              <span>{index < stage ? "OK" : index + 1}</span>
              {label}
              <b>{index < stage ? "Complete" : index === stage ? "Working" : "Queued"}</b>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function useCurrentAudit() {
  const [audit, setAudit] = useState<Audit>(samples[0]);
  useEffect(() => {
    window.requestAnimationFrame(() => {
      try {
        const raw = sessionStorage.getItem(currentKey);
        setAudit(raw ? (JSON.parse(raw) as Audit) : samples[0]);
      } catch {
        setAudit(samples[0]);
      }
    });
  }, []);
  return audit;
}

function Results() {
  const audit = useCurrentAudit();
  const [status, setStatus] = useState<IssueStatus | "all">("all");
  const [category, setCategory] = useState("all");
  const [impact, setImpact] = useState<IssueImpact | "all">("all");
  const [query, setQuery] = useState("");
  const issues = audit.issues.filter(
    (issue) =>
      (status === "all" || issue.status === status) &&
      (category === "all" || issue.category === category) &&
      (impact === "all" || issue.impact === impact) &&
      `${issue.title} ${issue.explanation} ${issue.fix}`.toLowerCase().includes(query.toLowerCase()),
  );

  async function copySummary() {
    await navigator.clipboard.writeText(
      `Nexora SiteLens report ${audit.id}: ${audit.url} scored ${audit.score}/100 (${scoreLabel(audit.score)}). Top recommendation: ${audit.issues.find((issue) => issue.status !== "passed")?.title ?? "Keep monitoring the site."}`,
    );
  }

  function shareReport() {
    void navigator.clipboard.writeText(`${window.location.origin}/results?id=${audit.id}`);
  }

  return (
    <Shell>
      <section className="reporttop">
        <div>
          <span className="eyebrow">
            {audit.mode === "demo" ? "Demo Analysis" : "Live Analysis"} · {audit.id}
          </span>
          <h1>
            {scoreLabel(audit.score)} website health, <em>clear next steps.</em>
          </h1>
          <p>
            Audited URL: {audit.url} · Final URL: {audit.finalUrl} · {audit.date} · {audit.duration}
          </p>
        </div>
        <Score value={audit.score} size="lg" />
        <div className="reportactions">
          <button onClick={copySummary}>Copy summary</button>
          <button onClick={() => window.print()}>Download / print PDF</button>
          <button onClick={() => saveAudit(audit)}>Save report</button>
          <button onClick={shareReport}>Share report</button>
          <Link className="button secondary" href="/audit-progress">
            Rerun audit
          </Link>
        </div>
      </section>
      <section className="report">
        <div className="notice">
          <b>{audit.mode === "demo" ? "Demo data" : "Live data"}</b>
          <span>
            {audit.mode === "demo"
              ? "No PageSpeed API key is configured, so this report uses deterministic sample data."
              : "Live audit data came through the server-side API route."}
          </span>
        </div>
        <div className="scoregrid">
          {audit.categories.map((item) => (
            <article key={item.name}>
              <i>{categoryIcons[item.name]}</i>
              <div>
                <span>{item.name}</span>
                <small>{item.detail}</small>
              </div>
              <Score value={item.score} size="sm" />
            </article>
          ))}
        </div>
        <div className="summary">
          <div>
            <span className="eyebrow">Executive summary</span>
            <h2>{audit.summary}</h2>
            <p>
              Overall score uses editable weights: performance 25%, SEO 20%, accessibility 15%, security 15%,
              mobile UX 15% and technical health 10%.
            </p>
          </div>
          <div className="snapshot">
            <span>Score breakdown</span>
            {audit.categories.map((item) => (
              <p key={item.name}>
                <b>{item.score}</b> {item.name}
              </p>
            ))}
          </div>
        </div>
        <div className="recommend">
          <div className="sectiontitle">
            <div>
              <span className="eyebrow">Top recommended improvements</span>
              <h2>Start with the biggest impact.</h2>
            </div>
          </div>
          {audit.issues
            .filter((item) => item.status !== "passed")
            .slice(0, 3)
            .map((item, index) => (
              <article key={item.id}>
                <b>0{index + 1}</b>
                <div>
                  <span className={`pill ${item.status}`}>{item.impact} impact</span>
                  <h3>{item.title}</h3>
                  <p>{item.fix}</p>
                </div>
                <span className="category">{item.category}</span>
              </article>
            ))}
        </div>
        <div className="issues">
          <div className="sectiontitle">
            <div>
              <span className="eyebrow">All audit checks</span>
              <h2>Every signal, explained.</h2>
            </div>
          </div>
          <div className="filters">
            {(["all", "critical", "warning", "passed"] as const).map((value) => (
              <button className={status === value ? "active" : ""} onClick={() => setStatus(value)} key={value}>
                {value}
              </button>
            ))}
          </div>
          <div className="historytools">
            <input aria-label="Search issues" placeholder="Search issues..." value={query} onChange={(event) => setQuery(event.target.value)} />
            <select aria-label="Filter category" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">All categories</option>
              {audit.categories.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
            <select aria-label="Filter impact" value={impact} onChange={(event) => setImpact(event.target.value as IssueImpact | "all")}>
              <option value="all">All impacts</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          {issues.length ? (
            issues.map((item) => (
              <details key={item.id}>
                <summary>
                  <span className={`statusdot ${item.status}`}>{item.status === "passed" ? "OK" : "!"}</span>
                  <div>
                    <b>{item.title}</b>
                    <small>
                      {item.category} · {item.priority} · {item.impact} impact
                    </small>
                  </div>
                  <span>Open</span>
                </summary>
                <div className="issuedetail">
                  <p>
                    <b>Explanation</b>
                    {item.explanation}
                  </p>
                  <p>
                    <b>Why it matters</b>
                    {item.why}
                  </p>
                  <p>
                    <b>Recommended fix</b>
                    {item.fix}
                  </p>
                  {item.technical && (
                    <p>
                      <b>Technical detail</b>
                      {item.technical}
                    </p>
                  )}
                </div>
              </details>
            ))
          ) : (
            <div className="empty">
              <b>No matching issues</b>
              <p>Change the filters or search term to see more checks.</p>
            </div>
          )}
        </div>
        <div className="reportend">
          <Link className="button" href="/">
            Return home
          </Link>
          <Link href="/history">View audit history</Link>
        </div>
      </section>
    </Shell>
  );
}

function History() {
  const [items, setItems] = useState<Audit[]>(samples);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    window.requestAnimationFrame(() => {
      const stored = readHistory();
      setItems(stored);
      if (!localStorage.getItem(storageKey)) writeHistory(stored);
    });
  }, []);

  function persist(next: Audit[]) {
    setItems(next);
    writeHistory(next);
  }

  const list = useMemo(() => {
    return [...items]
      .filter((item) => item.url.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => {
        if (sort === "highest") return b.score - a.score;
        if (sort === "lowest") return a.score - b.score;
        if (sort === "oldest") return a.date.localeCompare(b.date);
        return b.date.localeCompare(a.date);
      });
  }, [items, query, sort]);

  return (
    <Shell>
      <section className="pageintro">
        <span className="eyebrow">Your audit library</span>
        <h1>History that helps you see progress.</h1>
        <p>Open, compare, rerun or remove reports stored safely in this browser.</p>
      </section>
      <section className="history">
        <div className="historytools">
          <input placeholder="Search by website..." value={query} onChange={(event) => setQuery(event.target.value)} />
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="highest">Highest score</option>
            <option value="lowest">Lowest score</option>
          </select>
          <button onClick={() => window.confirm("Clear all saved audits?") && persist([])}>Clear history</button>
        </div>
        {list.length ? (
          list.map((audit) => (
            <article key={audit.id}>
              <Score value={audit.score} size="sm" />
              <div className="siteinfo">
                <b>{audit.url}</b>
                <span>
                  {audit.date} · {audit.duration} · {audit.mode}
                </span>
              </div>
              <div className="tinycats">
                {audit.categories.slice(0, 4).map((item) => (
                  <span key={item.name}>
                    {item.name.slice(0, 3).toUpperCase()} <b>{item.score}</b>
                  </span>
                ))}
              </div>
              <div className="rowactions">
                <Link href="/results" onClick={() => sessionStorage.setItem(currentKey, JSON.stringify(audit))}>
                  Open
                </Link>
                <button
                  onClick={() => {
                    sessionStorage.setItem(requestedUrlKey, audit.url);
                    window.location.href = "/audit-progress";
                  }}
                >
                  Rerun
                </button>
                <button aria-label={`Delete ${audit.url}`} onClick={() => persist(items.filter((item) => item.id !== audit.id))}>
                  Delete
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="empty">
            <b>No saved audits</b>
            <p>Run an audit to start tracking website health.</p>
            <Link className="button" href="/#audit">
              Run an audit
            </Link>
          </div>
        )}
        <div className="compare">
          <div>
            <span className="eyebrow">Compare reports</span>
            <h2>See improvements and regressions.</h2>
            <p>Compare two saved reports across overall score and every category.</p>
          </div>
          <Link className="button secondary" href="/compare">
            Compare reports
          </Link>
        </div>
      </section>
    </Shell>
  );
}

function Compare() {
  const [items, setItems] = useState<Audit[]>(samples);
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(1);

  useEffect(() => {
    window.requestAnimationFrame(() => setItems(readHistory()));
  }, []);

  const a = items[left] ?? samples[0];
  const b = items[right] ?? samples[1];

  return (
    <Shell>
      <section className="pageintro">
        <span className="eyebrow">Report comparison</span>
        <h1>Measure what changed.</h1>
        <p>Positive changes are improvements; negative changes are regressions.</p>
      </section>
      <section className="history">
        <div className="historytools">
          <select value={left} onChange={(event) => setLeft(Number(event.target.value))}>
            {items.map((item, index) => (
              <option value={index} key={item.id}>
                {item.url} · {item.date}
              </option>
            ))}
          </select>
          <select value={right} onChange={(event) => setRight(Number(event.target.value))}>
            {items.map((item, index) => (
              <option value={index} key={item.id}>
                {item.url} · {item.date}
              </option>
            ))}
          </select>
        </div>
        <div className="compare">
          <div>
            <span className="eyebrow">Overall change</span>
            <h2>
              {b.score - a.score >= 0 ? "+" : ""}
              {b.score - a.score} points
            </h2>
            <p>
              {a.url} compared with {b.url}
            </p>
          </div>
          <Score value={b.score} size="lg" />
        </div>
        {a.categories.map((item, index) => {
          const after = b.categories[index]?.score ?? item.score;
          const change = after - item.score;
          return (
            <article key={item.name}>
              <div className="siteinfo">
                <b>{item.name}</b>
                <span>{change > 0 ? "Improvement" : change < 0 ? "Regression" : "Unchanged"}</span>
              </div>
              <div className="tinycats">
                <span>
                  BEFORE <b>{item.score}</b>
                </span>
                <span>
                  AFTER <b>{after}</b>
                </span>
                <span>
                  CHANGE <b>{change > 0 ? "+" : ""}{change}</b>
                </span>
              </div>
            </article>
          );
        })}
      </section>
    </Shell>
  );
}

const pageCopy = {
  how: [
    "A clearer way to improve",
    "From URL to action plan.",
    "SiteLens validates the address, runs six review passes and translates findings into a weighted report.",
  ],
  about: [
    "Built by Nexora Digital",
    "Better signals. Better websites.",
    "Nexora SiteLens makes technical website review approachable for founders, product teams and marketers.",
  ],
  privacy: [
    "Privacy Policy",
    "Your data, handled clearly.",
    "Demo-mode history is stored locally in your browser. Live providers should be documented before public launch.",
  ],
  terms: [
    "Terms and Conditions",
    "Simple terms for a useful tool.",
    "Automated audits provide informational guidance and cannot replace a complete professional review.",
  ],
} as const;

function ContentPage({ kind }: { kind: keyof typeof pageCopy }) {
  const [tag, title, lead] = pageCopy[kind];
  return (
    <Shell>
      <section className="pageintro compact">
        <span className="eyebrow">{tag}</span>
        <h1>{title}</h1>
        <p>{lead}</p>
      </section>
      <section className="prosegrid">
        <article>
          <h2>Clear scope</h2>
          <p>Checks use observable website signals and explain their limits clearly.</p>
        </article>
        <article>
          <h2>Actionable output</h2>
          <p>Each issue includes its impact, why it matters and a practical recommended fix.</p>
        </article>
        <article>
          <h2>User control</h2>
          <p>Saved demo reports remain in browser storage and can be deleted at any time.</p>
        </article>
      </section>
    </Shell>
  );
}

function NotFound() {
  return (
    <Shell>
      <section className="notfound">
        <span>404</span>
        <h1>This signal went quiet.</h1>
        <p>The page may have moved or never existed.</p>
        <Link className="button" href="/">
          Back to homepage
        </Link>
      </section>
    </Shell>
  );
}

export default function AuditApp({ view }: { view: View }) {
  if (view === "home") return <Home />;
  if (view === "progress") return <Progress />;
  if (view === "results") return <Results />;
  if (view === "history") return <History />;
  if (view === "compare") return <Compare />;
  if (view === "how" || view === "about" || view === "privacy" || view === "terms") return <ContentPage kind={view} />;
  return <NotFound />;
}
