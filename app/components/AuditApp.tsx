"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { siteConfig } from "../config";
import {
  Audit,
  IssueImpact,
  IssueStatus,
  deterministicNumber,
  normalizeUrl,
  samples,
  scoreLabel,
} from "../lib/data";

type View = "home" | "progress" | "results" | "history" | "compare" | "how" | "about" | "privacy" | "terms" | "notfound";

const storageKey = "nexora-sitelens-history";
const currentKey = "nexora-sitelens-current";
const requestedUrlKey = "nexora-sitelens-url";
const stickyDismissKey = "nexora-sitelens-sticky-dismissed";
const categories = ["Performance", "SEO", "Accessibility", "Security", "Mobile UX", "Technical Health"] as const;
const categoryIcons: Record<string, string> = {
  Performance: "PF",
  SEO: "SEO",
  Accessibility: "AX",
  Security: "SC",
  "Mobile UX": "UX",
  "Technical Health": "TH",
};
const categoryBenefits: Record<string, string> = {
  Performance: "Understand what may slow down the first impression.",
  SEO: "Find visibility signals that help pages make sense to search engines.",
  Accessibility: "Improve access, structure and usability for more visitors.",
  Security: "Review visible transport and security-header signals.",
  "Mobile UX": "Check whether small-screen visitors get a usable experience.",
  "Technical Health": "Spot foundation issues that can weaken growth work.",
};
const progressInsights = [
  "Reviewing page structure",
  "Checking mobile usability signals",
  "Prioritising issues by business impact",
  "Preparing your improvement roadmap",
];

function trackEvent(name: string, detail?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("sitelens-analytics", { detail: { name, ...detail } }));
}

function displayHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0];
  }
}

function faviconFor(url: string) {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(displayHost(url))}&sz=64`;
}

function analysisLabel(mode: Audit["mode"]) {
  return mode === "live" ? "Live Analysis" : "Preliminary Analysis";
}

function analysisDescription(mode: Audit["mode"]) {
  return mode === "live"
    ? "Live Performance Data is connected through the server-side PageSpeed route and combined with SiteLens recommendations."
    : "Some findings may be estimated when external measurement services are unavailable. Confirm critical decisions with a detailed professional review.";
}

type NexoraRecommendation = {
  headline: string;
  message: string;
  services: string[];
  primaryLabel: string;
  secondaryLabel: string;
  tone: "strong" | "growth" | "recovery";
  prefilledMessage: string;
  weakestCategory: string;
};

const scoreCopy = {
  strong: {
    headlines: [
      "Strong Foundation. Ready for Refinement.",
      "Your Website Is Performing Well. Now Optimise the Details.",
      "A Good Website Can Still Convert Better.",
      "Your Next Gains Are in the Details.",
    ],
    messages: [
      "Your website has a strong base. Nexora Digital can help refine speed, SEO structure, mobile experience and conversion paths.",
      "SiteLens found a healthy foundation. The next step is polishing the details that affect trust, clarity and visitor action.",
      "The report suggests your site is in good shape, with room for sharper technical and conversion improvements.",
      "A stronger foundation makes optimisation more valuable. Nexora Digital can help improve the details without overbuilding.",
    ],
  },
  growth: {
    headlines: [
      "Your Website Has Clear Growth Opportunities.",
      "Fix the Right Issues Before Spending More on Marketing.",
      "A Few Strategic Improvements Could Make a Big Difference.",
      "Your Website Needs a Focused Improvement Plan.",
    ],
    messages: [
      "SiteLens found several issues that may affect visibility, usability and trust. Nexora Digital can prioritise and implement the most valuable fixes.",
      "Before pushing more traffic to the website, it makes sense to improve the areas that may be weakening visitor confidence.",
      "Your report shows practical improvement opportunities. A focused plan can help turn those findings into cleaner execution.",
      "The site is usable, but the findings point to changes that could create a better foundation for SEO and marketing.",
    ],
  },
  recovery: {
    headlines: [
      "Your Website Needs Focused Technical Attention.",
      "Strengthen the Foundation Before Scaling Marketing.",
      "Critical Issues Should Be Fixed First.",
      "Your Website Needs a Recovery Plan.",
    ],
    messages: [
      "Important technical and user-experience issues may be limiting performance. Nexora Digital can help rebuild the foundation in a structured way.",
      "The report points to foundational problems that should be addressed before larger marketing campaigns are scaled.",
      "SiteLens found issues that deserve focused attention. Nexora Digital can help organise the fixes into a practical recovery plan.",
      "A stronger technical and user-experience base can make future SEO, ads and content work more reliable.",
    ],
  },
};

const categoryCtas: Record<string, string[]> = {
  Performance: ["Improve Site Speed", "Optimise Performance", "Plan Speed Fixes"],
  SEO: ["Improve Search Visibility", "Fix SEO Foundations", "Plan SEO Improvements"],
  Accessibility: ["Improve Accessibility", "Review Inclusive Design", "Fix Usability Barriers"],
  Security: ["Review Security Signals", "Plan Technical Protection", "Fix Header Issues"],
  "Mobile UX": ["Improve Mobile Experience", "Fix Mobile Friction", "Plan Responsive Updates"],
  "Technical Health": ["Clean Up Technical Issues", "Fix Site Foundations", "Plan Technical Improvements"],
};

const categoryServiceCombos: Record<string, string[][]> = {
  Performance: [["Performance Optimisation", "Technical Website Fixes", "Website Design and Redesign"], ["Performance Optimisation", "Mobile Experience Improvements", "Technical Website Fixes"], ["Performance Optimisation", "SEO Foundations", "Technical Website Fixes"]],
  SEO: [["SEO Foundations", "Technical Website Fixes", "Website Design and Redesign"], ["SEO Foundations", "Performance Optimisation", "Technical Website Fixes"], ["SEO Foundations", "Mobile Experience Improvements", "Website Design and Redesign"]],
  Accessibility: [["Technical Website Fixes", "Mobile Experience Improvements", "Website Design and Redesign"], ["Mobile Experience Improvements", "Technical Website Fixes", "SEO Foundations"], ["Website Design and Redesign", "Mobile Experience Improvements", "Technical Website Fixes"]],
  Security: [["Technical Website Fixes", "Performance Optimisation", "Website Design and Redesign"], ["Technical Website Fixes", "SEO Foundations", "Performance Optimisation"], ["Technical Website Fixes", "Mobile Experience Improvements", "Website Design and Redesign"]],
  "Mobile UX": [["Mobile Experience Improvements", "Website Design and Redesign", "Performance Optimisation"], ["Mobile Experience Improvements", "Technical Website Fixes", "SEO Foundations"], ["Website Design and Redesign", "Mobile Experience Improvements", "Technical Website Fixes"]],
  "Technical Health": [["Technical Website Fixes", "SEO Foundations", "Performance Optimisation"], ["Technical Website Fixes", "Website Design and Redesign", "Mobile Experience Improvements"], ["Technical Website Fixes", "Performance Optimisation", "SEO Foundations"]],
};

function getWeakestCategory(audit: Audit) {
  return [...audit.categories].sort((a, b) => a.score - b.score)[0];
}

function getTopIssues(audit: Audit) {
  return audit.issues.filter((issue) => issue.status !== "passed");
}

function selectDeterministicVariant<T>(seed: string, items: T[]) {
  return items[deterministicNumber(seed, 0, items.length - 1)];
}

function buildNexoraRecommendation(audit: Audit): NexoraRecommendation {
  const weakest = getWeakestCategory(audit);
  const secondWeakest = [...audit.categories].sort((a, b) => a.score - b.score)[1] ?? weakest;
  const topIssues = getTopIssues(audit);
  const topCritical = topIssues.find((issue) => issue.status === "critical") ?? topIssues[0];
  const criticalCount = audit.issues.filter((issue) => issue.status === "critical").length;
  const warningCount = audit.issues.filter((issue) => issue.status === "warning").length;
  const tone = audit.score >= 80 ? "strong" : audit.score >= 50 ? "growth" : "recovery";
  const seed = `${audit.id}-${displayHost(audit.url)}-${weakest.name}-${audit.score}`;
  const serviceCombo = selectDeterministicVariant(seed, categoryServiceCombos[weakest.name] ?? categoryServiceCombos["Technical Health"]);
  const services = serviceCombo.filter((name) => siteConfig.services.some((service) => service.name === name)).slice(0, 3);
  const headline = selectDeterministicVariant(`${seed}-headline`, scoreCopy[tone].headlines);
  const baseMessage = selectDeterministicVariant(`${seed}-message`, scoreCopy[tone].messages);
  const primaryLabel = selectDeterministicVariant(`${seed}-cta`, categoryCtas[weakest.name] ?? ["Get an Improvement Plan"]);
  const issuePart = topCritical ? ` The main visible issue is "${topCritical.title}".` : "";
  const message = `${baseMessage} The weakest area is ${weakest.name}, followed by ${secondWeakest.name}.${issuePart}`;
  const prefilledMessage = `Hi Nexora Digital, I completed a SiteLens audit for ${displayHost(audit.url)}. My score was ${audit.score}, the weakest area was ${weakest.name}, and the report found ${criticalCount} critical issue(s) and ${warningCount} warning(s). I would like help improving the website.`;
  return {
    headline,
    message,
    services,
    primaryLabel,
    secondaryLabel: "Talk to Nexora Digital",
    tone,
    prefilledMessage,
    weakestCategory: weakest.name,
  };
}

function contactHref(auditOrUrl?: Audit | string, subject = "Nexora SiteLens website improvement enquiry") {
  const body =
    typeof auditOrUrl === "object"
      ? buildNexoraRecommendation(auditOrUrl).prefilledMessage
      : auditOrUrl
        ? `Hi Nexora Digital, I used SiteLens to review my website and would like help understanding and fixing the results. Website: ${auditOrUrl}`
        : "Hi Nexora Digital, I would like help improving my website after reviewing SiteLens.";
  return `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function whatsappHref(auditOrUrl?: Audit | string) {
  const message =
    typeof auditOrUrl === "object"
      ? buildNexoraRecommendation(auditOrUrl).prefilledMessage
      : `Hi Nexora Digital, I used SiteLens to review my website and would like help understanding and fixing the results. Website: ${auditOrUrl ?? ""}`;
  if (!siteConfig.contact.whatsapp) return contactHref(auditOrUrl);
  return `https://wa.me/${siteConfig.contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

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
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState("/");
  const navItems = [
    ["Home", "/"],
    ["How It Works", "/how-it-works"],
    ["Audit History", "/history"],
    ["Compare", "/compare"],
    ["About", "/about"],
  ];

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 8);
    const frame = window.requestAnimationFrame(() => {
      setPath(window.location.pathname);
      sync();
    });
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
    };
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("sitelens-theme", next ? "dark" : "light");
  }
  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <Link className="brand" href="/" aria-label="Nexora SiteLens home">
        <span className="brandmark">N</span>
        <span>
          Nexora <b>SiteLens</b>
          <small>by Nexora Digital</small>
        </span>
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-label="Toggle navigation menu"
        aria-expanded={open}
        aria-controls="primary-nav"
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
        <span />
      </button>
      <nav id="primary-nav" className={open ? "open" : ""} aria-label="Primary navigation">
        {navItems.map(([label, href]) => (
          <Link key={href} href={href} className={path === href ? "active" : ""} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="head-actions">
        <button className="theme-toggle" type="button" aria-label="Switch colour theme" onClick={toggleTheme}>
          {dark ? "Light" : "Dark"}
        </button>
        <Link className="button small" href="/#audit">
          Audit Your Website
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer>
      <div className="footer-brand">
        <div className="brand">
          <span className="brandmark">N</span>
          <span>
            Nexora <b>SiteLens</b>
          </span>
        </div>
      <p>{siteConfig.tagline}</p>
      <p>SiteLens is a website intelligence service by Nexora Digital.</p>
      </div>
      <div className="footerlinks">
        <Link href="/#audit">Audit Website</Link>
        <Link href="/how-it-works">How It Works</Link>
        <Link href="/history">History</Link>
        <Link href="/compare">Compare</Link>
        <Link href="/about">About</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <a href={siteConfig.nexoraUrl} target="_blank" rel="noopener noreferrer">
          Nexora Digital
        </a>
        <a href={contactHref()} onClick={() => trackEvent("consultation_cta_clicked")}>
          Contact
        </a>
        <a href={siteConfig.socialLinks.instagram} target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
        <span>© 2026 {siteConfig.companyName}</span>
      </div>
      <p className="footer-note">
        Automated findings should be validated before major technical or business decisions.
      </p>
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

function ConsultationCTA({ audit, compact = false }: { audit?: Audit; compact?: boolean }) {
  const recommendation = audit ? buildNexoraRecommendation(audit) : null;
  const href = contactHref(audit);
  return (
    <section className={compact ? `consult-card compact ${recommendation?.tone ?? ""}` : `consult-card ${recommendation?.tone ?? ""}`}>
      <div>
        <span className="eyebrow">{compact ? "Need help implementing these fixes?" : "Recommended next step"}</span>
        <h2>{recommendation ? recommendation.headline : siteConfig.consultation.title}</h2>
        <p>{recommendation ? recommendation.message : siteConfig.consultation.description}</p>
        {recommendation && (
          <div className="service-chips" aria-label="Recommended Nexora Digital services">
            {recommendation.services.map((service) => (
              <span key={service}>{service}</span>
            ))}
          </div>
        )}
      </div>
      <div className="consult-actions">
        <a className="button" href={href} onClick={() => trackEvent("consultation_cta_clicked", { source: "email" })}>
          {recommendation ? recommendation.primaryLabel : siteConfig.consultation.primaryLabel}
        </a>
        <a className="button secondary" href={whatsappHref(audit)} onClick={() => trackEvent("whatsapp_clicked")}>
          {recommendation ? recommendation.secondaryLabel : siteConfig.consultation.secondaryLabel}
        </a>
        <a className="text-cta" href={siteConfig.nexoraUrl} target="_blank" rel="noopener noreferrer">
          Visit Nexora Digital
        </a>
      </div>
    </section>
  );
}

function LeadCaptureForm({ auditUrl = "" }: { auditUrl?: string }) {
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState("");
  const endpoint = siteConfig.contact.leadFormEndpoint;
  const fallback = contactHref(auditUrl, "Website improvement plan request");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!endpoint) {
      setStatus("No form endpoint is configured yet. Please use email or WhatsApp and Nexora Digital will reply directly.");
      return;
    }
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch(endpoint, { method: "POST", body: formData });
      if (!response.ok) throw new Error("Form submission failed");
      setStatus("Thanks. Your enquiry was sent to Nexora Digital.");
      trackEvent("lead_form_submitted");
      form.reset();
    } catch {
      setStatus("The form endpoint could not accept the request. Please use email or WhatsApp instead.");
    }
  }

  return (
    <section className="lead-panel" id="contact-nexora">
      <div>
        <span className="eyebrow">Website Improvement Plan</span>
        <h2>Share your website concern with Nexora Digital.</h2>
        <p>
          Use this panel when you want help prioritising or implementing the findings. If no form backend is configured,
          email and WhatsApp remain available.
        </p>
      </div>
      <form onSubmit={submit} onFocus={() => !started && (setStarted(true), trackEvent("lead_form_started"))}>
        <label>
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Phone or WhatsApp
          <input name="phone" autoComplete="tel" />
        </label>
        <label>
          Website URL
          <input name="website" type="url" autoComplete="url" defaultValue={auditUrl} />
        </label>
        <label>
          Main concern
          <select name="concern" defaultValue="Full website improvement plan">
            <option>Website redesign</option>
            <option>Speed optimisation</option>
            <option>SEO improvements</option>
            <option>Mobile usability</option>
            <option>Accessibility</option>
            <option>Technical fixes</option>
            <option>Full website improvement plan</option>
          </select>
        </label>
        <label className="wide">
          Optional message
          <textarea name="message" rows={4} placeholder="Tell Nexora Digital what you want to improve." />
        </label>
        <p className="consent">By submitting, you agree that Nexora Digital may contact you about your website enquiry.</p>
        <div className="lead-actions">
          <button type="submit">Send Enquiry</button>
          <a href={fallback}>Email Instead</a>
          <a href={whatsappHref(auditUrl)}>WhatsApp</a>
        </div>
        {status && <p className="formnote" role="status">{status}</p>}
      </form>
    </section>
  );
}

function NexoraMarketingSection() {
  return (
    <section className="nexora-section">
      <div>
        <span className="eyebrow">From insight to implementation</span>
        <h2>From Website Insights to Real Improvements</h2>
        <p>
          SiteLens helps uncover the issues. Nexora Digital helps turn those findings into a practical improvement
          plan, from speed and mobile usability to SEO foundations and full website redesign.
        </p>
      </div>
      <div className="service-grid">
        {siteConfig.services.slice(0, 4).map((service) => (
          <a
            key={service.name}
            href={siteConfig.nexoraUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("nexora_service_clicked", { service: service.name })}
          >
            <b>{service.name}</b>
            <span>{service.description}</span>
          </a>
        ))}
      </div>
      <div className="hero-actions">
        <a className="button" href={contactHref()} onClick={() => trackEvent("consultation_cta_clicked")}>
          Work With Nexora Digital
        </a>
        <a className="button secondary" href={siteConfig.nexoraUrl} target="_blank" rel="noopener noreferrer">
          Visit Nexora Digital
        </a>
      </div>
    </section>
  );
}

function RelevantServices({ audit }: { audit: Audit }) {
  const recommendation = buildNexoraRecommendation(audit);
  const services = recommendation.services
    .map((name) => siteConfig.services.find((service) => service.name === name))
    .filter(Boolean) as typeof siteConfig.services[number][];
  return (
    <section className="relevant-services">
      <span className="eyebrow">Recommended based on your report</span>
      <h2>Relevant Nexora Digital services</h2>
      <div className="service-grid small">
        {services.map((service) => (
          <a key={service.name} href={contactHref(audit)} onClick={() => trackEvent("nexora_service_clicked", { service: service.name })}>
            <b>{service.name}</b>
            <span>{service.description}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function StickyConsultationBar({ audit }: { audit: Audit }) {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    const alreadyDismissed = sessionStorage.getItem(stickyDismissKey) === "1";
    const sync = () => setVisible(window.scrollY > 520 && !alreadyDismissed);
    const frame = window.requestAnimationFrame(() => {
      setDismissed(alreadyDismissed);
      sync();
    });
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
    };
  }, []);
  if (dismissed || !visible) return null;
  return (
    <aside className="sticky-consult" aria-label="Website improvement help">
      <button
        type="button"
        aria-label="Dismiss website improvement help"
        onClick={() => {
          sessionStorage.setItem(stickyDismissKey, "1");
          setDismissed(true);
        }}
      >
        ×
      </button>
      <span>Want help fixing these issues?</span>
      <a href={contactHref(audit)}>Get Improvement Plan</a>
      <a href={whatsappHref(audit)}>Contact Nexora</a>
    </aside>
  );
}

function Home() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const recent = useMemo(() => readHistory().slice(0, 3), []);
  const isValidUrl = Boolean(normalizeUrl(url));

  function startAudit() {
    if (busy) return;
    const normalized = normalizeUrl(url);
    if (!normalized) {
      setError("Enter a valid public website address. Only HTTP and HTTPS URLs are supported.");
      return;
    }
    setBusy(true);
    trackEvent("audit_started", { source: "home" });
    sessionStorage.setItem(requestedUrlKey, normalized);
    window.location.href = "/audit-progress";
  }

  return (
    <Shell>
      <section className="hero">
        <div className="eyebrow">
          <span>Website Intelligence by Nexora Digital</span>
          <i />
          <span>{siteConfig.productDescriptor}</span>
        </div>
        <h1>
          Find What Is Holding Your Website Back
        </h1>
        <p className="lede">
          Analyse performance, SEO, accessibility, mobile usability, technical health and security signals, then get
          clear priorities for improving your website.
        </p>
        <div id="audit" className={`auditbox ${error ? "invalid" : ""} ${isValidUrl ? "valid" : ""}`}>
          <label htmlFor="url">Website address</label>
          <div className="urlrow">
            <span className="url-icon" aria-hidden="true">{isValidUrl ? "✓" : "⌁"}</span>
            <input
              id="url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => event.key === "Enter" && startAudit()}
              placeholder="Enter your website URL"
              autoComplete="url"
              aria-invalid={Boolean(error)}
            />
            <button disabled={busy} onClick={startAudit}>
              {busy ? <span className="loading-dot">Analysing Website</span> : "Audit My Website →"}
            </button>
          </div>
          {error && (
            <p className="formerror" role="alert">
              {error}
            </p>
          )}
          <div className="trust">
            <span>No sign-up required</span>
            <span>Clear recommendations</span>
            <span>Results in minutes</span>
          </div>
          {recent.length > 0 && (
            <div className="recent-domains" aria-label="Recent audit suggestions">
              {recent.map((item) => (
                <button key={item.id} type="button" onClick={() => setUrl(item.url)}>
                  {displayHost(item.url)}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="hero-preview" aria-label="SiteLens product preview">
          <div className="preview-top">
            <span>Overall website score</span>
            <Score value={74} size="md" />
          </div>
          {samples[1].categories.slice(0, 3).map((item) => (
            <p key={item.name}>
              <b>{item.name}</b>
              <span style={{ width: `${item.score}%` }} />
              <strong>{item.score}</strong>
            </p>
          ))}
          <div className="preview-issue">
            <b>Top-priority issue</b>
            <span>Render-blocking resources delay first paint.</span>
            <small>Recommendation: defer non-critical scripts and reduce unused CSS.</small>
          </div>
        </div>
      </section>

      <section className="credibility">
        <div>
          <span className="eyebrow">Before you spend more on marketing</span>
          <h2>Understand Your Website Before Spending More on Marketing</h2>
          <p>
            A website with unresolved speed, usability or technical issues can weaken advertising, SEO and conversion
            efforts. SiteLens helps identify what deserves attention first.
          </p>
        </div>
        <div className="trust-points">
          {["Clear prioritisation", "Business-friendly explanations", "Technical recommendations", "Nexora implementation support"].map((item) => (
            <span key={item}>{item}</span>
          ))}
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
              <p>{categoryBenefits[name]}</p>
              <small>Example checks: {samples[0].categories[index].checks.slice(0, 3).join(", ")}.</small>
              <Link href="/how-it-works">Explore checks</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="steps-flow" id="how-it-works">
        <article>
          <span>1</span>
          <h2>Enter Your Website</h2>
          <p>Add the URL you want to review. SiteLens validates the address before starting.</p>
        </article>
        <article>
          <span>2</span>
          <h2>Review Your Findings</h2>
          <p>Read category scores, priority issues and business-friendly explanations.</p>
        </article>
        <article>
          <span>3</span>
          <h2>Improve What Matters Most</h2>
          <p>Use the recommendations yourself or work with Nexora Digital to plan and implement the improvements.</p>
        </article>
      </section>

      <NexoraMarketingSection />

      <section className="prosegrid faq">
        <article>
          <h2>What Businesses Can Expect</h2>
          <p>Clear priorities, honest recommendations, practical implementation guidance and transparent scope.</p>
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
    "Validating website",
    "Connecting to the page",
    "Analysing performance",
    "Reviewing SEO structure",
    "Checking accessibility",
    "Inspecting security signals",
    "Evaluating mobile experience",
    "Preparing recommendations",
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
          trackEvent("audit_completed", { mode: audit.mode, score: audit.score });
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
        <span className="eyebrow">Analysis progress</span>
        <h1 aria-live="polite">{stages[stage]}</h1>
        <p>
          Reviewing <b>{displayHost(auditUrl)}</b>. This client-side progress flow follows the audit workflow while
          SiteLens prepares the report.
        </p>
        <p className="insight-text">{progressInsights[stage % progressInsights.length]}</p>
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
  const [actionStatus, setActionStatus] = useState("");
  const [copiedIssue, setCopiedIssue] = useState("");
  const issues = audit.issues.filter(
    (issue) =>
      (status === "all" || issue.status === status) &&
      (category === "all" || issue.category === category) &&
      (impact === "all" || issue.impact === impact) &&
      `${issue.title} ${issue.explanation} ${issue.fix}`.toLowerCase().includes(query.toLowerCase()),
  );
  const priorityIssues = audit.issues.filter((item) => item.status !== "passed").slice(0, 5);

  async function copySummary() {
    await navigator.clipboard.writeText(
      `Nexora SiteLens report ${audit.id}: ${audit.url} scored ${audit.score}/100 (${scoreLabel(audit.score)}). Top recommendation: ${audit.issues.find((issue) => issue.status !== "passed")?.title ?? "Keep monitoring the site."}`,
    );
    setActionStatus("Summary copied");
    window.setTimeout(() => setActionStatus(""), 1800);
  }

  async function copyIssue(issue: Audit["issues"][number]) {
    await navigator.clipboard.writeText(`${issue.title}: ${issue.fix}`);
    setCopiedIssue(issue.id);
    window.setTimeout(() => setCopiedIssue(""), 1500);
  }

  function shareReport() {
    void navigator.clipboard.writeText(`${window.location.origin}/results?id=${audit.id}`);
    trackEvent("report_shared");
    setActionStatus("Report link copied");
    window.setTimeout(() => setActionStatus(""), 1800);
  }

  return (
    <Shell>
      <StickyConsultationBar audit={audit} />
      <section className="reporttop">
        <div>
          <span className="eyebrow">{analysisLabel(audit.mode)} ? Report ID {audit.id}</span>
          <h1>
            {scoreLabel(audit.score)} website health, <em>clear next steps.</em>
          </h1>
          <p className="domainline">
            <span className="favicon-tile" style={{ backgroundImage: `url(${faviconFor(audit.url)})` }} aria-hidden="true" />
            <b>{displayHost(audit.url)}</b>
            <span>Audited {audit.date}</span>
            <span>Final URL: {displayHost(audit.finalUrl)}</span>
            <span>{audit.duration}</span>
          </p>
        </div>
        <Score value={audit.score} size="lg" />
        <div className="reportactions">
          <button onClick={copySummary}>Copy summary</button>
          <button onClick={() => (trackEvent("report_printed"), window.print())}>Download / print PDF</button>
          <button onClick={() => (saveAudit(audit), setActionStatus("Report saved"), window.setTimeout(() => setActionStatus(""), 1800))}>Save report</button>
          <button onClick={shareReport}>Share report</button>
          <Link className="button secondary" href="/audit-progress">
            Rerun audit
          </Link>
          <span className="action-status" aria-live="polite">{actionStatus}</span>
        </div>
      </section>
      <section className="report">
        <div className="notice">
          <b>{analysisLabel(audit.mode)}</b>
          <span>{analysisDescription(audit.mode)}</span>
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
            <h2>
              {audit.summary} Addressing the highest-priority items first can create a stronger base for SEO, usability
              and marketing.
            </h2>
            <p>
              SiteLens highlights likely visitor friction, technical gaps and trust signals. Nexora Digital can help
              turn these findings into a practical improvement scope.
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
              <span className="eyebrow">Fix These First</span>
              <h2>Start with the highest-priority improvements.</h2>
            </div>
          </div>
          {priorityIssues.map((item, index) => (
            <article key={item.id}>
              <b>0{index + 1}</b>
              <div>
                <span className={`pill ${item.status}`}>{item.impact} impact</span>
                <h3>{item.title}</h3>
                <p><strong>Business impact:</strong> {item.why}</p>
                <p><strong>Recommended action:</strong> {item.fix}</p>
                <p><strong>Expected benefit:</strong> A clearer, faster or more trustworthy website experience.</p>
                {item.status === "critical" && (
                    <a className="issue-help" href={contactHref(audit)}>
                    Discuss This Issue
                  </a>
                )}
              </div>
              <span className="category">{item.category}</span>
            </article>
          ))}
        </div>
        <ConsultationCTA audit={audit} compact />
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
                      {item.category} ? {item.priority} ? {item.impact} impact ? {item.complexity ?? "Moderate Work"}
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
                  <p>
                    <b>Estimated complexity</b>
                    {item.complexity ?? "Moderate Work"}
                  </p>
                  <p className="issue-actions">
                    <button type="button" onClick={() => copyIssue(item)}>{copiedIssue === item.id ? "✓ Copied" : "Copy Fix"}</button>
                    {(item.status === "critical" || item.impact === "High") && <a href={contactHref(audit)}>Discuss This Issue with Nexora</a>}
                  </p>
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
        <RelevantServices audit={audit} />
        <LeadCaptureForm auditUrl={audit.url} />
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
            <b>Your audit history will appear here.</b>
            <p>Run an audit to start tracking website health in this browser.</p>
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
        <p>Positive changes are improvements; negative changes are regressions. Different URLs are not directly comparable.</p>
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
        <ConsultationCTA audit={b} compact />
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
    "A Nexora Digital website intelligence service",
    "Understand your website's foundation.",
    "Nexora SiteLens is a website intelligence service created by Nexora Digital to help businesses understand their website's technical and user-experience foundation.",
  ],
  privacy: [
    "Privacy Policy",
    "Your data, handled clearly.",
    "Report history is stored locally in your browser unless you choose to contact Nexora Digital.",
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
          <p>Saved reports remain in browser storage and can be deleted at any time.</p>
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
