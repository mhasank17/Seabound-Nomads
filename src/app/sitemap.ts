import type { MetadataRoute } from "next";
import { businessConfig } from "@/config/business";
import { getActivePackages, getPublishedDestinations } from "@/lib/data/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = businessConfig.siteUrl.replace(/\/$/, "");
  const [{ data: destinations }, { data: packages }] = await Promise.all([
    getPublishedDestinations(),
    getActivePackages(),
  ]);

  const staticRoutes = [
    "",
    "/destinations",
    "/packages",
    "/activities",
    "/hotels",
    "/gallery",
    "/travel-info",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const destinationRoutes = destinations.map((d) => ({
    url: `${baseUrl}/destinations/${d.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const packageRoutes = packages.map((p) => ({
    url: `${baseUrl}/packages/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...destinationRoutes, ...packageRoutes];
}
