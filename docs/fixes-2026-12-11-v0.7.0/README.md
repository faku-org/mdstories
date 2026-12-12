# Fixes 2026-12-11 — v0.7.0 (favicon en v0.7.1)

## Hosting: stories.facupresa.com detrás de Cloudflare Access

- [x] DNS `stories.facupresa.com` (proxied) → VPS; certificado LE por DNS-01 (renewal configurado).
- [x] Access app para todo el host (Allow: `hola@facupresa.com`, sesión 24 h, OTP) con bypass por path para
      que la API siga intacta: `/codemode`, `/render`, `/f`, `/health` (bearer/UUID como hoy, sin Access).
- [x] Vhost nginx nuevo sin Basic Auth. El origen solo acepta tráfico que pasó por Cloudflare: un `geo`
      sobre `$realip_remote_addr` contra los rangos CF (`deploy/nginx/stories.facupresa.com` + conf.d en el VPS).
      Referencia en el repo: `deploy/nginx/stories.facupresa.com`.
- [x] `mdstories.wefaber.net` queda vivo durante la transición (API intacta); se retira cuando no queden
      consumidores apuntando ahí. La UI vieja deja de ser la puerta de entrada: el editor vive en `stories.*`.
- [x] Verificado 2026-12-11: `/` 302 al login de Access; `/health` 200; `/codemode/search` y `/render` sin
      token dan 401 de la app (no redirect de Access); `/f/*` 404; directo a la IP del VPS (con y sin
      `CF-Connecting-IP` spoofado) 403; `mdstories.wefaber.net` sin cambios (200 health / 401 basic).
- [~] Login OTP de punta a punta: redirect verificado; el ingreso real lo confirma Faku en su primera visita.

## UI: design system de la casa (Forest)

- [x] Migración de tokens ad-hoc (`canvas/ink/ink-muted/line`) a los roles del contrato vía
      `@wefaber/tokens` tema Forest (`bg`, `surface`, `border`, `text`, `muted`, `accent`, …).
- [x] Tipografía de chrome a Geist/Geist Mono (`@fontsource-variable`); las fuentes de la historia no cambian.
- [x] Radios a la escalera del kit (8/12/16), sombras tonalizadas (`shadow-float`), motion del kit
      (120/180/240 vía `--dur-*`), press `scale(0.98)`.
- [x] Tema claro además del oscuro (Forest light), toggle en la toolbar + atajo `T`, pintado antes del
      primer render desde `index.html` (sin flash). La historia exportada no sigue el tema: usa `--st-*`.
- [x] `bun run check` verde y export headless verificado contra el build nuevo (Arte.md → 4 PNG 1080×1920).

- [x] Favicon propio (marca tarjeta de historia en Forest) + PNG 16/32, apple-touch-icon 180 y manifest
      con iconos 192/512 generados desde la misma geometría (`public/favicon.svg`), en v0.7.1.

## Pendiente

- [ ] Migrar iconos de UI `lucide-react` → `runeicons-react` (regla de la casa; hoy desviación documentada en DESIGN.md).
- [ ] Retirar `mdstories.wefaber.net` cuando ningún consumidor (codemode/agentes/docs externos) lo use.
