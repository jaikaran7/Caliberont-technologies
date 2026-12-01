import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://caliberont.com";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/work", "/schoolkit", "/contact", ...projects.map((x) => `/work/${x.slug}`)].map((p) => ({ url: base + p, lastModified: new Date() })); }
