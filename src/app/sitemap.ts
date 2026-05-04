import type { MetadataRoute } from "next";
import { getAllArtistSlugs } from "@/lib/odoo/artists";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();
  const artistSlugs = await getAllArtistSlugs();

  return [
    {
      url: new URL("/", siteUrl).toString(),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...artistSlugs.map((slug) => ({
      url: new URL(`/artists/${slug}`, siteUrl).toString(),
      lastModified,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];
}
