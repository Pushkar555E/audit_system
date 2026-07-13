export const siteConfig = {
  productName: "Nexora SiteLens",
  shortName: "SiteLens",
  tagline: "Audit your website. Find issues. Improve performance.",
  companyName: "Nexora Digital",
  productDescriptor: "Website Intelligence and Improvement Platform",
  brandLine: "A Nexora Digital website intelligence service",
  nexoraUrl: process.env.NEXT_PUBLIC_NEXORA_URL || "https://nexora-digital-growth.vercel.app",
  contact: {
    email: process.env.NEXT_PUBLIC_NEXORA_EMAIL || "pushkarbusiness05@gmail.com",
    phone: process.env.NEXT_PUBLIC_NEXORA_PHONE || "",
    whatsapp: process.env.NEXT_PUBLIC_NEXORA_WHATSAPP || "",
    consultationUrl: process.env.NEXT_PUBLIC_CONSULTATION_URL || process.env.NEXT_PUBLIC_NEXORA_URL || "https://nexora-digital-growth.vercel.app/contact.html",
    leadFormEndpoint: process.env.NEXT_PUBLIC_LEAD_FORM_ENDPOINT || "",
  },
  consultation: {
    title: "Turn your audit into an improvement plan.",
    description:
      "SiteLens identifies the issues. Nexora Digital can help prioritise, design and implement the right improvements.",
    primaryLabel: "Get a Website Improvement Plan",
    secondaryLabel: "Talk to Nexora Digital",
  },
  services: [
    {
      name: "Website Design and Redesign",
      description: "Professional website structure, landing pages and redesign work for clearer trust and enquiries.",
      tags: ["SEO", "Mobile UX", "Technical Health"],
    },
    {
      name: "Performance Optimisation",
      description: "Speed, page weight and loading-experience improvements for business websites.",
      tags: ["Performance", "Technical Health"],
    },
    {
      name: "SEO Foundations",
      description: "On-page structure, metadata, content clarity and local visibility foundations.",
      tags: ["SEO"],
    },
    {
      name: "Mobile Experience Improvements",
      description: "Responsive layout, tap target, readability and mobile conversion improvements.",
      tags: ["Mobile UX", "Accessibility"],
    },
    {
      name: "Technical Website Fixes",
      description: "Practical cleanup for headers, technical signals, accessibility basics and maintainability.",
      tags: ["Security", "Accessibility", "Technical Health"],
    },
  ],
  socialLinks: {
    instagram: "https://www.instagram.com/nexoradigital2k26/",
    facebook: "https://www.facebook.com/profile.php?id=61591882406548",
  },
  scoreWeights: {
    Performance: 0.25,
    SEO: 0.2,
    Accessibility: 0.15,
    Security: 0.15,
    "Mobile UX": 0.15,
    "Technical Health": 0.1,
  },
  auditTimeoutMs: 45_000,
  analysisMode: process.env.PAGESPEED_API_KEY ? "live" : "preliminary",
} as const;

export type ScoreCategory = keyof typeof siteConfig.scoreWeights;
