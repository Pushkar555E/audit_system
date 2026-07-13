import type { Metadata } from "next";
import "./globals.css";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "Nexora SiteLens",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://audit-system-lime.vercel.app",
      description:
        "Website audit and improvement platform for reviewing performance, SEO, accessibility, mobile usability, security signals and technical health.",
      creator: { "@type": "Organization", name: "Nexora Digital" },
    },
    {
      "@type": "Organization",
      name: "Nexora Digital",
      url: "https://nexora-digital-growth.vercel.app",
      sameAs: [
        "https://www.instagram.com/nexoradigital2k26/",
        "https://www.facebook.com/profile.php?id=61591882406548",
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://audit-system-lime.vercel.app"),
  title: {
    default: "Nexora SiteLens | Website Audit and Improvement Platform",
    template: "%s | Nexora SiteLens",
  },
  description:
    "Audit your website across performance, SEO, accessibility, mobile usability, security signals and technical health with clear improvement priorities from Nexora SiteLens.",
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Nexora SiteLens | Website Audit and Improvement Platform",
    description:
      "Audit your website across performance, SEO, accessibility, mobile usability, security signals and technical health.",
    type: "website",
    url: "https://audit-system-lime.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexora SiteLens | Website Audit and Improvement Platform",
    description:
      "Audit your website across performance, SEO, accessibility, mobile usability, security signals and technical health.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        {children}
      </body>
    </html>
  );
}
