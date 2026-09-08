# Plan de Lanzamiento — Agentia Tools

> Versión: 2.0 — 7 septiembre 2026
> Estado: **EN PRODUCCIÓN** (soft launch completado de facto — ver §1.1)
> Revisión anterior: v1.0 (pre-lanzamiento, obsoleta)

---

## 1. Resumen ejecutivo

Agentia Tools es un directorio curado de herramientas de IA en español, con recomendador inteligente (búsqueda vectorial pgvector) y comparativas dinámicas. Monetización planificada vía afiliación (transparencia total) y, más adelante, suscripciones premium.

**Datos clave (verificados 07/09/2026):**
- **1.438 herramientas** en base de datos (sync diario automático funcionando)
- Producción live en **https://tools.agentia.click** (HTTP 200, deploy automático desde `main` vía GitHub Actions + Vercel)
- Traducción ES/EN: home, /herramientas, /recomendador, /comparativas, /precios, /sobre-nosotros, /afiliados ✅ (legales solo ES)
- Meta tag de verificación **Impact.com** insertado en `layout.tsx`
- Cookie banner implementado y montado en el layout
- Programa de afiliados **ElevenLabs activo** (primer enlace de afiliado operativo)

### 1.1 Situación real vs plan v1.0

El plan v1.0 asumía pre-lanzamiento. La realidad de septiembre 2026:

| Área | Plan v1.0 decía | Estado real |
|------|-----------------|-------------|
| Deploy | Pendiente | ✅ Hecho (producción + CI/CD) |
| Dominio | agentia.tools por configurar | ⚠️ Se usa **tools.agentia.click**; agentia.tools está **aparcado** (parking) |
| Sync de datos | No existía | ✅ Cron diario: nuevas tools + logos + commit/push automático |
| Cookie banner | Pendiente | ✅ Implementado (`cookie-banner.tsx`) |
| Search Console | No configurado | ✅ Verificada 08/09 (meta tag); sitemap enviado; error de panel = bug conocido de reporting (backlog), indexación en curso |
| Analytics | Ninguno | ✅ GA4 instalado 08/09 (`G-2GPP6KQYP9`) con Consent Mode v2 (mide solo tras aceptar banner) + Vercel Analytics como base cookieless |
| Afiliados | "Mes 2-3" | 🔄 En curso: 1 activo, 1 rechazado, redes en negociación |
| Votaciones | — | ⚠️ votes_count inventado (5 votos en todas) — riesgo de credibilidad |

---

## 2. Prioridades P0 — bugs y bloqueantes (descubiertos 07/09/2026)

> Orden de ejecución recomendado. Nada de marketing hasta tener P0 cerrado.

- [x] **P0.1 — robots.txt apunta a dominio aparcado** → ✅ FIXED 07/09/2026 (commit `a7e3722`): ahora `https://tools.agentia.click/sitemap.xml`, verificado en producción.
- [x] **P0.2 — sitemap.ts con baseUrl equivocado** → ✅ FIXED 07/09/2026 (commit `a7e3722`): las 1.324 URLs ahora apuntan al dominio real.
- [x] **P0.3 — Sin canonical ni metadataBase** → ✅ FIXED 07/09/2026 (commit `a7e3722`): `metadataBase` en layout + **generateMetadata en las 1.438 fichas** (title/desc/OG/canonical únicos — antes no tenían metadata propia).
- [x] **P0.4 — Decisión de dominio** → ✅ CERRADO 07/09/2026: `agentia.tools` **no es nuestro** (aparcado por un tercero) → descartado. Cero referencias runtime tras commit `a7e3722`. Dominio único y definitivo: `tools.agentia.click`.
- [x] **P0.5 — Commits pendientes** → ✅ FIXED 07/09/2026 (commit `413afaa`): fix de `use-translated-tool.ts` commiteado + `AFILIADOS-SEGUIMIENTO.xlsx` subido al repo (backup en GitHub).

## 2-bis. P1 — calidad de datos (credibilidad del directorio)

- [x] **P1.1 — votes_count falso** → ✅ FIXED 08/09/2026: contador falso eliminado de la web y sustituido por sistema de votación rápida real.
- [ ] **P1.2 — Precios congelados**: estimaciones, no datos reales. Mitigación corta: disclaimer visible "precios orientativos". Solución de fondo: scraping periódico de pricing (~1.400 sitios, vía sync diario existente).
- [ ] **P1.3 — best_for vacío en BD** (NULL en todas las tools): inferir con LLM a partir de use_cases. Mejora directa el recomendador.
- [ ] **P1.4 — arrays ES vacíos** (p. ej. Akool, Craiyon): fallback silencioso a EN — auditar y completar.

---

## 3. Objetivos próximos 90 días

### Semana 1 — Cimientos SEO y medición
- [x] Cerrar P0.1–P0.5 (bugs de dominio/canonical + commits)
- [x] Google Search Console: verificar tools.agentia.click y enviar sitemap corregido ✅ 08/09 — además sitemap convertido a estático puro por CDN (commit `cae1a71`)
- [x] Analytics instalado 08/09/2026: **GA4** (`G-2GPP6KQYP9`, gratis, métricas creíbles ante redes de afiliación) con **Consent Mode v2** — carga denegada por defecto y solo mide tras aceptar el banner (RGPD). Vercel Analytics queda como línea base cookieless. Plausible quedó descartado por ser de pago y Umami Cloud gratis por quedarse corto (10k eventos).
- [x] Lighthouse en producción; optimizar logos > 50KB ✅ 08/09/2026: **home 57→97, /herramientas 74→91, ficha 98→100** (móvil). 274 logos comprimidos (−93%, 15.8MB→1.1MB), listado con renderizado progresivo + lazy-load (24.7MB→520KB transferidos), GA4 solo tras consentimiento, fuente latin única, notebook-lm.png corrupto reparado.

### Semanas 2-4 — Crecimiento inicial
- [x] Captura de emails ✅ 08/09/2026 (commits `8dcdeef`+`c53f8ca`): `NewsletterForm` bilingüe en footer, API `/api/subscribe` (validación + rate-limit 5/10min/IP + upsert idempotente), migración `008_newsletter_subscribers.sql` — **PENDIENTE: pegarla en SQL Editor de Supabase** (tabla no existe aún → API devuelve 503 not_setup). Sin doble opt-in hasta integrar Brevo/Resend.
- [ ] Registrar en directorios: Product Hunt, AlternativeTo, directorios ES de startups
- [ ] Cuentas sociales: X @AgentiaTools + página LinkedIn; post de lanzamiento + 3-5 posts educativos programados
- [ ] Outreach: 20 comunidades hispanas de IA (Reddit, Discord, Telegram) — mensaje no-spam
- [ ] Contactar 5-10 creadores de contenido IA en español
- [ ] Primera newsletter (requisito: captura de emails en la web — ✅ hecho 08/09)

### Mes 2-3 — Monetización y contenido
- [ ] Desplegar enlaces de afiliado activos en fichas y comparativas (empezando por ElevenLabs)
- [ ] Contenido SEO: comparativas profundas por keyword ("mejor X para Y" en español)
- [ ] Re-aplicar a HubSpot (con métricas Plausible) y reintentar PartnerStack cuando haya tráfico
- [ ] Sistema de votación real (tras decidir modelo de usuarios)

---

## 4. Checklist técnico (estado verificado)

### DNS y dominio
- [x] tools.agentia.click operativo en Vercel ✅
- [x] ~~agentia.tools~~ descartado 07/09 (no es nuestro — aparcado por tercero)
- [ ] Decidir y configurar email de contacto del dominio (hoy: synaptialab@gmail.com)

### SEO
- [x] robots.txt ✅ ( FIXED 07/09: sitemap al dominio correcto — commit `a7e3722`)
- [x] sitemap.xml ✅ ( FIXED 07/09: 1.324 URLs al dominio correcto — commit `a7e3722`; revisar hueco vs 1.438 tools)
- [x] Meta tags por página ✅
- [x] OG image ✅ / Twitter card ✅ / 404 page ✅
- [x] Canonical + metadataBase ✅ ( FIXED 07/09 — commit `a7e3722`, incluye generateMetadata en fichas)
- [ ] Google Search Console: verificar + indexar
- [ ] Plausible (u alternativa privacy-first)

### Legal
- [x] /privacidad /terminos /cookies ✅
- [x] Banner de cookies implementado y montado ✅
- [ ] Revisar textos legales: mencionan el dominio correcto y datos reales de contacto
- [ ] Página /afiliados con disclaimer de enlaces (existe — verificar texto EN/ES)

### Performance y calidad
- [ ] Medir Lighthouse en producción
- [ ] Optimizar logos > 50KB
- [ ] Verificar 0 errores 404 en recursos estáticos
- [ ] E2E: búsqueda, filtros, recomendador (wizard completo), comparativas
- [ ] Toggle EN/ES en TODAS las páginas (legales siguen solo ES)
- [ ] Test en móvil real (no solo DevTools)

---

## 5. Checklist de contenido

- [ ] Hero copy revisado por Sergio
- [ ] Herramientas destacadas: dinámicas (no hardcoded)
- [ ] CTA principal claro en home
- [ ] Recomendador: mensajes de ejemplo OK, wizard sin errores, respuesta útil
- [ ] Comparativas: ≥3 predefinidas visibles; selección múltiple funcional
- [ ] Captura de emails (newsletter) — hoy inexistente, bloquea objetivo de audiencia
- [ ] Página de precios: mantener landing "Próximamente"; textos legales al activar

---

## 6. Marketing y outreach

### Redes
- [ ] Cuenta X @AgentiaTools
- [ ] Página LinkedIn (Synaptia Lab / Agentia Tools)
- [ ] Post de lanzamiento + 3-5 posts educativos programados

### Directorios y prensa
- [ ] Product Hunt (día del push de lanzamiento)
- [ ] AlternativeTo, directorios ES
- [ ] Comunicado 300-500 palabras + lista de 10 periodistas/blogueros tech ES
- [ ] Enviar nota cuando haya 500+ visitas/día (medible con Plausible)

---

## 7. Monetización: estado de afiliados (07/09/2026)

> Detalle completo en `docs/AFILIADOS-SEGUIMIENTO.xlsx` (hojas: Programa, Top 10, Ingresos, Roadmap)

### Programas individuales
| Programa | Estado | Siguiente paso |
|----------|--------|----------------|
| **ElevenLabs** | ✅ Activo (20% recurrente) | Insertar enlace en ficha BD + comparativas |
| **HubSpot** | ❌ Rechazado 07/09/2026 | Responden a replique — draft de respuesta preparado; reenviar con métricas Plausible |
| Canva | 🔄 Pendiente (Canvassador) | Follow-up |
| HeyGen, Synthesia, ClickUp, Surfer SEO | 🔄 Pendientes | Completar registros |
| ~~Jasper, Windsurf~~ | Eliminados | No aceptan afiliados individuales |
| ~~Perplexity~~ | Eliminado | Sin programa público |

### Redes de afiliación
| Red | Estado | Siguiente paso |
|-----|--------|----------------|
| **PartnerStack** | ⚠️ Acceso a Marketplace limitado ("not a great fit… may be in the future") | Reintentar en 2-3 meses con métricas reales |
| **Impact.com** | 🔄 Verificación de sitio insertada (meta tag en layout) | Completar aplicación cuando pida tráfico → esperar Plausible |
| **Tradedoubler** | 🔄 Conversación abierta (email de Partner Support) | Enviar respuesta (draft preparado); fuerte en ES, complementa |

### Principios
- CPA/CPL sí; CPC no (tráfico de directorio no monetiza bien por click)
- Prioridad a programas **recurrentes** (SaaS suscripción)
- Disclaimer de afiliado visible y elegante en cada página con enlaces
- Nunca inventar cifras de tráfico en solicitudes — instalar analítica primero

---

## 8. Timeline

```
Semana 1 (ahora)
├── P0: robots/sitemap/canonical + decisión dominio
├── Commits pendientes (use-translated-tool, xlsx)
├── Search Console + Plausible
└── Lighthouse + logos

Semana 2-4
├── Directorios + redes sociales + outreach comunidades
├── Captura de emails + primera newsletter
└── Enlaces ElevenLabs en producción

Mes 2-3
├── Contenido SEO (comparativas por keyword ES)
├── Re-apply HubSpot / PartnerStack con métricas
├── Votación real + best_for relleno
└── Primeros ingresos (> $0)
```

---

## 9. Responsabilidades

| Tarea | Responsable | Notas |
|-------|-------------|-------|
| Deploys y CI/CD | Automático | main → Vercel producción; develop → preview |
| Sync diario (tools + logos) | Automático (cron) | Commit+push incluido desde 04/09 |
| Estrategia y copy | Sergio | Revisión bloque a bloque |
| Registro en programas de afiliados | Sergio | Con soporte de drafts de Hermes |
| Bugs/código | Sergio + Hermes | Hermes propone, Sergio revisa antes de push a main |
| Comunicación (redes, prensa) | Sergio | |

---

## 10. Herramientas y cuentas

| Servicio | Estado |
|----------|--------|
| Vercel (producción + preview) | ✅ Operativo |
| Dominio tools.agentia.click | ✅ Operativo (DNS wildcard → Vercel, gestionado en Porkbun) |
| agentia.tools | ❌ Descartado (no es nuestro, aparcado por tercero) |
| Supabase (BD + pgvector) | ✅ Operativo |
| Google Search Console | ❌ Pendiente |
| Plausible Analytics | ❌ Pendiente (recomendado) |
| Product Hunt / X / LinkedIn | ❌ Crear |
| Email contacto | synaptialab@gmail.com (decidir email de dominio) |

---

## 11. Métricas de éxito (próximos 90 días)

| Métrica | Objetivo 30d | Objetivo 90d |
|---------|--------------|--------------|
| Visitas únicas | 1.000 | 10.000 |
| Clicks en enlaces de afiliado | — | 500 |
| Conversiones afiliación | — | 10 |
| Ingresos afiliación | > $0 | > $100 |
| Emails capturados | 50 | 500 |
| Páginas indexadas (GSC) | 500 | 1.400+ |
| Backlinks | 5 | 20 |

---

## 12. Gestión de riesgos (actualizada)

| Riesgo | Prob. | Impacto | Mitigación |
|--------|-------|---------|------------|
| Sitemap/robots en dominio aparcado (P0.1-2) | Cierto | Alto | Fix inmediato — bloquea todo el SEO orgánico |
| Contenido duplicado sin canonical | Alta | Alto | metadataBase + canonical (P0.3) |
| Rechazos de afiliados por perfil débil | Cierto | Medio | Plausible + contenido + re-apply con métricas |
| votes_count falso descubierto por usuarios | Media | Medio | P1.1: ocultar/resetear |
| Precios desactualizados | Alta | Medio | Disclaimer + scraping en sync diario |
| Dependencia de un solo afiliado activo (ElevenLabs) | Alta | Medio | Diversificar redes (Tradedoubler, Impact) |
| Sync diario introduce tools sin logo | Media | Bajo | Pipeline de logos ya integrado; monitorizar |
| Sin captura de emails | Alta | Medio | Formulario newsletter semana 2-4 |
