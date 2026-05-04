const DEFAULT_SITE_URL = "http://localhost:3000";

export function getSiteUrl(): URL {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    process.env.NEXTAUTH_URL,
    DEFAULT_SITE_URL,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;

    try {
      return new URL(candidate.startsWith("http") ? candidate : `https://${candidate}`);
    } catch {
      continue;
    }
  }

  return new URL(DEFAULT_SITE_URL);
}
