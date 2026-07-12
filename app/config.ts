export const siteConfig = {
  productName: "Nexora SiteLens",
  shortName: "SiteLens",
  tagline: "Audit your website. Find issues. Improve performance.",
  companyName: "Nexora Digital",
  consultation: {
    title: "Turn your audit into an improvement plan.",
    description: "Get a practical second opinion from Nexora Digital and focus on the fixes that matter most.",
    label: "Book a free consultation",
    href: "mailto:pushkarbusiness05@gmail.com",
  },
  socialLinks: {
    instagram: "https://www.instagram.com/nexoradigital2k26/",
    facebook: "https://www.facebook.com/profile.php?id=61591882406548",
  },
  nexoraUrl: process.env.NEXT_PUBLIC_NEXORA_URL || "http://localhost:3000",
  scoreWeights: {
    Performance: 0.25,
    SEO: 0.2,
    Accessibility: 0.15,
    Security: 0.15,
    "Mobile UX": 0.15,
    "Technical Health": 0.1,
  },
  auditTimeoutMs: 45_000,
  demoMode: !process.env.PAGESPEED_API_KEY,
} as const;

export type ScoreCategory = keyof typeof siteConfig.scoreWeights;
