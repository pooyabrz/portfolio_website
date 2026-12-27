import { experiments } from "@/content/experiments";
import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { canonical } from "@/lib/paths";
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/",
    "/work",
    "/about",
    "/lab",
    "/contact",
    "/research",
    "/github",
    "/explore",
    ...experiments.map(([slug]) => "/lab/" + slug),
  ];
  return [
    ...pages.map((p) => ({
      url: canonical(p),
      changeFrequency: "monthly" as const,
      priority: p === "/" ? 1 : 0.7,
    })),
    ...projects.map((p) => ({
      url: canonical(`/work/${p.slug}`),
      changeFrequency: "monthly" as const,
      priority: p.featured ? 0.8 : 0.6,
    })),
  ];
}
