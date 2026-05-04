import type { OdooApiError, OdooApiResponse } from "./types";

const ODOO_BASE_URL = process.env.ODOO_BASE_URL;
const ODOO_API_KEY = process.env.ODOO_API_KEY;

if (!ODOO_BASE_URL || !ODOO_API_KEY) {
  // Solo advertir en desarrollo — en producción los env vars deben estar configurados
  if (process.env.NODE_ENV === "development") {
    console.warn("[Odoo Client] ODOO_BASE_URL o ODOO_API_KEY no configurados. Ver .env.local.example");
  }
}

export class OdooClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown
  ) {
    super(message);
    this.name = "OdooClientError";
  }
}

export function logAndReturn<T>(err: unknown, fallback: T, context: string): T {
  if (err instanceof OdooClientError) {
    const details = {
      status: err.status,
      message: err.message,
      body: err.body,
    };

    if (err.status === 404) {
      console.info(`[Odoo Client] ${context}: not found`, details);
      return fallback;
    }

    if (err.status >= 500) {
      console.error(`[Odoo Client] ${context}: upstream/server error`, details);
      return fallback;
    }

    console.warn(`[Odoo Client] ${context}: request failed`, details);
    return fallback;
  }

  console.error(`[Odoo Client] ${context}: unexpected error`, err);
  return fallback;
}

async function odooFetch<T>(
  endpoint: string,
  options: RequestInit & { revalidate?: number | false } = {}
): Promise<T> {
  if (!ODOO_BASE_URL || !ODOO_API_KEY) {
    throw new OdooClientError("Odoo no configurado. Revisa las variables de entorno.", 500);
  }

  const { revalidate, ...fetchOptions } = options;

  const res = await fetch(`${ODOO_BASE_URL}/api/v2/${endpoint}`, {
    ...fetchOptions,
    headers: {
      Authorization: `Bearer ${ODOO_API_KEY}`,
      "Content-Type": "application/json",
      ...fetchOptions.headers,
    },
    next: revalidate !== undefined ? { revalidate } : { revalidate: 3600 },
  });

  if (!res.ok) {
    let errorBody: OdooApiError | undefined;
    try {
      errorBody = await res.json();
    } catch {
      // respuesta no-JSON
    }
    throw new OdooClientError(
      errorBody?.error?.message ?? `Odoo API error ${res.status}`,
      res.status,
      errorBody
    );
  }

  const json: OdooApiResponse<T> = await res.json();
  return json.data;
}

export const odooClient = {
  get: <T>(endpoint: string, revalidate?: number | false) =>
    odooFetch<T>(endpoint, { method: "GET", revalidate }),

  post: <T>(endpoint: string, body: unknown) =>
    odooFetch<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
      revalidate: false,
    }),

  patch: <T>(endpoint: string, body: unknown) =>
    odooFetch<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(body),
      revalidate: false,
    }),

  postForm: <T>(endpoint: string, formData: FormData) =>
    odooFetch<T>(endpoint, {
      method: "POST",
      body: formData,
      headers: {}, // No Content-Type — browser lo setea con boundary
      revalidate: false,
    }),
};
