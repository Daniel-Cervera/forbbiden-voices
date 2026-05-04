# Forbidden Voices — Roadmap por fases

> Este roadmap asume los supuestos conservadores listados al final de `01-AUDIT.md` §6. Si el usuario responde algo distinto, ajustar antes de empezar la fase 1.

Cada fase tiene: objetivo, alcance (in-scope), no-alcance (out-of-scope), tareas, criterios de aceptación. Las fases son **secuenciales**; no empezar la siguiente sin cerrar la anterior.

---

## Fase 0 — Higiene y seguridad (1–2 días)

**Objetivo:** dejar el repo en estado mergeable y eliminar el riesgo del proxy abierto antes de añadir nada.

**Tareas:**
- [x] Cerrar el proxy `api/odoo/[...path]/route.ts`: allowlist de paths permitidos (`artists`, `artists/{slug}`, `artists/{id}/albums`, `products`); rechazar el resto con 403.
- [x] Quitar `PATCH` y métodos no usados del proxy hasta que haya auth.
- [x] Centralizar logging — sustituir `try { ... } catch { return null }` por un helper `logAndReturn(err, fallback)` que distingue 404 de 5xx.
- [ ] Añadir `metadataBase` en `layout.tsx`.
- [ ] Crear `app/robots.ts` y `app/sitemap.ts` (sitemap dinámico desde slugs Odoo).
- [ ] Borrar SVGs de plantilla en `public/` y los componentes muertos (`HorseTrail.tsx`, `ThermalTrailLazy.tsx`) si no se van a usar — o documentar por qué se conservan.
- [ ] Añadir scripts `typecheck`, `format` (prettier) al `package.json`.
- [ ] README real (qué es, cómo correrlo, variables de entorno, deploy).
- [ ] Confirmar/definir Tailwind theme: `--color-platinum`, `--color-thermal-hot/mid/cold/core` en `globals.css` (`@theme inline`). Verificar que las clases `text-platinum`, `bg-thermal-cold`, etc., realmente resuelvan.
- [ ] CI mínimo: GitHub Actions con `lint` + `typecheck` + `build` en cada PR.

**Criterio de aceptación:** `npm run build` pasa sin warnings; el proxy rechaza paths arbitrarios; un humano nuevo puede levantar el proyecto leyendo el README.

---

## Fase 1 — Autenticación de artistas (3–5 días)

**Objetivo:** un artista puede registrarse, iniciar sesión y tener una sesión persistente. Sin esto, no hay onboarding real ni dashboard.

**Decisión de stack:** **Auth.js (NextAuth v5)** con provider de credenciales contra Odoo (Odoo valida usuario/password) + magic link por email. JWT en cookie httpOnly.

**Tareas:**
- [ ] Instalar `next-auth@beta`, configurar `auth.ts` raíz.
- [ ] Endpoint en Odoo: `POST /api/v2/auth/login` (Odoo 19 ya expone esto vía `/web/session/authenticate`; envolverlo).
- [ ] Provider Credentials → llama a Odoo, recibe `partner_id` y `displayName`, los firma en JWT.
- [ ] Provider Email (magic link) — opcional fase 1.5.
- [ ] Middleware (`src/middleware.ts`) que protege `/dashboard/**` y `/onboarding/**`.
- [ ] Páginas: `/login`, `/registro`, `/recuperar` (mismo branding que landing).
- [ ] Server action `logout`.
- [ ] El proxy de Odoo (`api/odoo/[...path]`) ahora pasa el `partner_id` de la sesión como header `X-Artist-Id` y Odoo valida ownership.

**Criterio de aceptación:** un artista puede hacer signup → recibe email → entra → ve `/dashboard` con su displayName. Un usuario no autenticado en `/dashboard` redirige a `/login`.

---

## Fase 2 — Onboarding completo (3–4 días)

**Objetivo:** cerrar el flujo de afiliación que hoy está mocheado.

**Tareas:**
- [ ] UI multi-step en `/onboarding` (4 pantallas + confirmación) con barra de progreso térmica.
- [ ] **Subida real de archivos** — usar `formData` con `multipart/form-data` y `odooClient.postForm`. Subir contrato PDF e ID al modelo `ir.attachment` de Odoo asociado al `res.partner`.
- [ ] Avatar y banner: subir a Odoo, obtener URLs públicas (o servir desde el proxy con cache).
- [ ] Estado `pendiente_revision` → email al admin del sello → admin aprueba en Odoo → webhook a Next que invalida ISR de `/artistas`.
- [ ] Persistencia entre steps: guardar borrador en Odoo (no en cookies — los archivos no caben).
- [ ] Validar tamaños/tipos en server (no solo cliente).

**Criterio de aceptación:** un nuevo artista completa los 4 pasos, sus archivos están en Odoo, el admin recibe notificación y puede aprobar. Tras aprobación, `/artists/{slug}` aparece publicada.

---

## Fase 3 — Catálogo musical y player (4–6 días)

**Objetivo:** los modales `MÚSICA` de la landing y la sección `DISCOGRAFÍA` de la página de artista dejan de ser placeholders.

**Tareas:**
- [ ] Endpoints Odoo: `albums`, `tracks`, soporte para subir audio (preview MP3 30s + master WAV/FLAC privado).
- [ ] Storage: master files en bucket privado (S3/R2), previews públicos servidos vía proxy con caching agresivo.
- [ ] Player web: un solo `<AudioPlayer>` global persistente (Zustand para estado), barra inferior tipo Spotify, controles play/pause/seek/skip.
- [ ] Modal "MÚSICA" del Experience consume catálogo destacado (top 10 del sello).
- [ ] Página de artista lista álbumes → click → modal con tracks → click track → play.
- [ ] ISRC visible y copiable.

**Criterio de aceptación:** se puede escuchar 30s de cualquier track desde cualquier ruta; el player sobrevive a navegación entre páginas.

---

## Fase 4 — Tienda de merch + checkout (5–7 días)

**Objetivo:** el modal `TIENDA` y la sección `MERCH` por artista convierten en venta real.

**Tareas:**
- [ ] Modelo Odoo: `product.template` + variantes (talla, color), stock vivo desde Odoo.
- [ ] Carrito en cliente (Zustand persistente en localStorage).
- [ ] Checkout: integrar **Stripe Checkout** (modo `payment`, no subscription) — crea `sale.order` en Odoo al confirmar webhook.
- [ ] Páginas: `/tienda`, `/tienda/[product-slug]`, `/checkout/exito`, `/checkout/cancelado`.
- [ ] Email de confirmación desde Odoo (su workflow nativo).
- [ ] Tracking de envíos: enlace a Odoo Stock o Shippo.

**Criterio de aceptación:** una compra real con tarjeta de prueba Stripe genera pedido en Odoo, descuenta stock, dispara email, y el comprador ve confirmación.

---

## Fase 5 — Dashboard de artista (5–8 días)

**Objetivo:** el artista logueado puede gestionar su perfil, subir música y ver ventas.

**Secciones:**
- [ ] `/dashboard` — overview: ventas del mes, streams, próximos lanzamientos.
- [ ] `/dashboard/perfil` — editar bio, colores, redes, avatar/banner.
- [ ] `/dashboard/musica` — listar álbumes, subir nuevo álbum (formulario con tracks múltiples), drag-drop de archivos.
- [ ] `/dashboard/merch` — CRUD de productos del artista (con aprobación del sello).
- [ ] `/dashboard/regalias` — tabla descargable (CSV/PDF) de regalías por mes, generada desde Odoo.
- [ ] `/dashboard/ventas` — pedidos con merch del artista.

**Criterio de aceptación:** un artista puede subir un álbum nuevo de 8 tracks sin escribir a un humano; las regalías del último cierre se descargan en PDF.

---

## Fase 6 — Distribución a DSPs (10+ días — depende de proveedor)

**Objetivo:** desde la app, un álbum aprobado se distribuye a Spotify, Apple Music, Deezer, etc.

**Decisión clave:** elegir agregador. Opciones:
- **Revelator API** — más completo, white-label, caro.
- **SonoSuite** — buen middle-ground.
- **DistroKid Partner API** — más popular, menos flexible.
- **Manual via Odoo** — el sello sube manualmente; la app solo marca estado. (Recomendado para MVP.)

**Tareas (si se elige integración real):**
- [ ] Cliente del agregador detrás de un adapter `lib/distribution/`.
- [ ] Estado por release: `borrador → cola → entregado_dsp → publicado → con_isrc`.
- [ ] Sync semanal de stats (streams, países, ingresos).
- [ ] Mostrar gráficas en dashboard.

---

## Fase 7 — Pulido de experiencia y SEO (3–4 días)

- [ ] Skip-to-content, atajos de teclado en player.
- [ ] Lighthouse > 90 en mobile.
- [ ] Open Graph dinámico por artista/álbum (imagen generada con `@vercel/og`).
- [ ] Sitemap XML completo + JSON-LD `MusicGroup` / `MusicAlbum` / `Product`.
- [ ] i18n EN/ES con `next-intl` si el sello cruza fronteras.
- [ ] Analytics: PostHog (autohospedado) o Plausible.

---

## Fase 8 — Operación (continuo)

- [ ] Sentry para errores client + server.
- [ ] Backups automáticos de Odoo.
- [ ] Renovación de API keys con rotación.
- [ ] Documentación viva en `/docs`.
- [ ] Onboarding doc para nuevos devs.

---

## Cronograma agregado (estimado, dev solo)

| Fase | Días | Acumulado |
|---|---|---|
| 0 | 2 | 2 |
| 1 | 4 | 6 |
| 2 | 4 | 10 |
| 3 | 5 | 15 |
| 4 | 6 | 21 |
| 5 | 7 | 28 |
| 6 | 10+ | 38+ |
| 7 | 4 | 42+ |

**MVP comercial mínimo = Fase 0–4 (≈3 semanas).** Permite afiliar artistas, mostrarlos, escuchar y vender merch. El resto se itera con artistas reales en producción.
