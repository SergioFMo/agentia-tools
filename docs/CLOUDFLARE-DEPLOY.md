# ============================================================
# Agentia Tools — Cloudflare Pages Deployment Guide
# ============================================================

## Prerequisites
- Cuenta en cloudflare.com
- Repo privado en GitHub: synaptialab/agentia-tools

## Step 1: Crear proyecto en Cloudflare Pages

1. Ve a https://pages.cloudflare.com
2. Click "Create a project"
3. Click "Connect to Git"
4. Autoriza GitHub si es la primera vez
5. Busca y selecciona el repo `synaptialab/agentia-tools`
6. En "Set up builds and deployments":

```
   Production branch:      main
   Build command:         npm run build
   Build output directory: (leave empty or set to .next)

   Root directory:         /frontend   ← IMPORTANTE
```

7. Click "Save and Deploy"

## Step 2: Configurar variables de entorno

En la misma pantalla (o después en Project Settings → Environment Variables):

| Variable | Valor |
|----------|-------|
| `NEXT_PUBLIC_APP_URL` | `https://agentia.tools` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://ztyiroctxktfmtpsxwsh.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (clave pública de Supabase) |
| `NEXT_PUBLIC_ENABLE_RECOMMENDER` | `true` |
| `NEXT_PUBLIC_ENABLE_ANALYTICS` | `false` |

⚠️ `SUPABASE_SERVICE_ROLE_KEY` es solo para server-side — añádela como secrets si la necesitas.

## Step 3: Configurar dominio personalizado

1. Project Settings → Custom domains
2. Añade `agentia.tools`
3. Cloudflare provee automáticamente el certificado SSL

## Step 4: Verificar despliegue

Tras el primer deploy, visita `https://agentia.tools` y verifica:
- [ ] Homepage carga con las 4 herramientas destacadas
- [ ] Banner de cookies aparece
- [ ] Navegación funciona (/herramientas, /recomendador, etc.)

## Notas técnicas

- Cloudflare Pages usa Workers runtime (no Node.js puro)
- Las API routes (`/api/*`) se ejecutan como Cloudflare Workers
- El团长 de imágenes se sirve desde el CDN de Cloudflare
- Logo y archivos estáticos: cache TTL 1 día (configurado en vercel.json)
