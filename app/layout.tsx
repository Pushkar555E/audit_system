import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Nexora SiteLens | Website Audit Platform",
    template: "%s | Nexora SiteLens",
  },
  description:
    "Audit SEO, performance, accessibility, security, mobile usability and technical health with clear recommendations.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Nexora SiteLens",
    description: "Audit your website. Find issues. Improve performance.",
    type: "website",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
