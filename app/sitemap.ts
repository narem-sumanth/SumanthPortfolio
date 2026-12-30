import type { MetadataRoute } from "next";
import { portfolio } from "@/lib/portfolio";
import { SITE_URL } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const images = portfolio.getProjects().flatMap((p) => p.screenshots?.map((shot) => `${SITE_URL}${shot.src}`) ?? []);
  // Content is compiled into the build, so the build date is the last change.
  return [{ url: `${SITE_URL}/`, lastModified: new Date(), images }];
}
