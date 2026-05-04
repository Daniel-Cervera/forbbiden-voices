# Forbidden Voices

Forbidden Voices es la plataforma web de un sello discografico independiente del ecosistema Zorakode. El MVP combina una landing experiencial de marca, paginas publicas por artista y la base tecnica para conectar catalogo, onboarding y merch con Odoo 19 Headless.

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS v4
- Framer Motion
- Zod
- Odoo 19 Headless via `/api/v2/*`

## Setup

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Abre `http://localhost:3000`.

## Variables de entorno

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ODOO_BASE_URL=https://tu-odoo.ejemplo.com
ODOO_API_KEY=tu_api_key_aqui
NEXTAUTH_SECRET=genera_con_openssl_rand_base64_32
NEXTAUTH_URL=http://localhost:3000
```

`ODOO_API_KEY` es solo server-side. No debe usarse en componentes cliente ni exponerse con prefijo `NEXT_PUBLIC_`.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run format
```

## Odoo

El cliente server-side vive en `src/lib/odoo`. El proxy publico esta en `src/app/api/odoo/[...path]/route.ts` y solo permite endpoints de catalogo en modo `GET`:

- `artists`
- `artists/{slug}`
- `artists/{id}/albums`
- `products`

Las mutaciones quedan bloqueadas hasta que exista Auth.js y validacion de ownership.

## Deploy

Configura las variables de entorno en Vercel o en el proveedor elegido. La URL publica debe quedar en `NEXT_PUBLIC_SITE_URL` para metadata, sitemap y robots.
