import type { MetadataRoute } from "next";

const baseUrl = "https://audit-system-lime.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/how-it-works", "/history", "/compare", "/about", "/privacy", "/terms"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));
}
