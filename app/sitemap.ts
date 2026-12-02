import type { MetadataRoute } from "next";
import { getAllProjects } from "@/lib/projects";
import { assetItems } from "@/lib/web/copy";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/work", "/about", "/contact", "/assets", "/links"].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  const projectRoutes = getAllProjects().map((project) => ({
    url: `${siteUrl}/work/${project.slug}`,
    lastModified: new Date(),
  }));

  const assetRoutes = assetItems.map((asset) => ({
    url: `${siteUrl}/assets/${asset.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...assetRoutes, ...projectRoutes];
}
