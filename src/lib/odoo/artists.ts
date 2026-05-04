import { logAndReturn, odooClient } from "./client";
import type { OdooArtist, OdooAlbum } from "./types";

export async function getArtistBySlug(slug: string): Promise<OdooArtist | null> {
  try {
    return await odooClient.get<OdooArtist>(`artists/${slug}`, 3600);
  } catch (err) {
    return logAndReturn(err, null, `get artist by slug "${slug}"`);
  }
}

export async function getAllArtistSlugs(): Promise<string[]> {
  try {
    const artists = await odooClient.get<Pick<OdooArtist, "slug">[]>(
      "artists?fields=slug",
      86400
    );
    return artists.map((a) => a.slug);
  } catch (err) {
    return logAndReturn(err, [], "get all artist slugs");
  }
}

export async function getArtistAlbums(artistId: number): Promise<OdooAlbum[]> {
  return odooClient.get<OdooAlbum[]>(`artists/${artistId}/albums`, 3600);
}
