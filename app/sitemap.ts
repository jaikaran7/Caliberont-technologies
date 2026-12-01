import type { MetadataRoute } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://caliberont.com";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/work", "/schoolkit", "/contact"].map((p) => ({ url: base + p, lastModified: new Date() })); }
