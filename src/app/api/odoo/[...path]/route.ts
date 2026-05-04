import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const ODOO_BASE_URL = process.env.ODOO_BASE_URL;
const ODOO_API_KEY = process.env.ODOO_API_KEY;

const routeParamsSchema = z.object({
  path: z.array(z.string().min(1)).min(1),
});

const artistSlugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const artistIdSchema = z.string().regex(/^\d+$/);

// Public proxy: the Odoo API key stays server-side and only approved catalog endpoints pass through.
export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const parsedParams = routeParamsSchema.safeParse(await params);

  if (!parsedParams.success) {
    return NextResponse.json({ error: "Ruta de Odoo inválida" }, { status: 400 });
  }

  return proxyGetToOdoo(req, parsedParams.data.path);
}

async function proxyGetToOdoo(req: NextRequest, pathSegments: string[]): Promise<NextResponse> {
  if (!ODOO_BASE_URL || !ODOO_API_KEY) {
    return NextResponse.json({ error: "Backend no configurado" }, { status: 503 });
  }

  const allowedPath = getAllowedOdooPath(pathSegments);

  if (!allowedPath) {
    return NextResponse.json({ error: "Endpoint de Odoo no permitido" }, { status: 403 });
  }

  const url = new URL(`/api/v2/${allowedPath}`, ODOO_BASE_URL);

  req.nextUrl.searchParams.forEach((value, key) => url.searchParams.set(key, value));

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Authorization: `Bearer ${ODOO_API_KEY}`,
      Accept: "application/json",
    },
  });

  const responseBody = await res.text();

  if (!res.ok) {
    logUpstreamResponse(allowedPath, res.status, responseBody);
  }

  const headers = new Headers();
  const contentType = res.headers.get("content-type");
  if (contentType) {
    headers.set("content-type", contentType);
  }

  return new NextResponse(responseBody, {
    status: res.status,
    headers,
  });
}

function logUpstreamResponse(path: string, status: number, body: string) {
  const details = {
    path,
    status,
    body: body.slice(0, 500),
  };

  if (status === 404) {
    console.info("[Odoo Proxy] Upstream resource not found", details);
    return;
  }

  if (status >= 500) {
    console.error("[Odoo Proxy] Upstream server error", details);
    return;
  }

  console.warn("[Odoo Proxy] Upstream request failed", details);
}

function getAllowedOdooPath(pathSegments: string[]): string | null {
  if (pathSegments.length === 1) {
    const [resource] = pathSegments;
    return resource === "artists" || resource === "products" ? resource : null;
  }

  if (pathSegments.length === 2) {
    const [resource, slug] = pathSegments;
    return resource === "artists" && artistSlugSchema.safeParse(slug).success
      ? `${resource}/${slug}`
      : null;
  }

  if (pathSegments.length === 3) {
    const [resource, artistId, childResource] = pathSegments;

    return resource === "artists" &&
      artistIdSchema.safeParse(artistId).success &&
      childResource === "albums"
      ? `${resource}/${artistId}/${childResource}`
      : null;
  }

  return null;
}
