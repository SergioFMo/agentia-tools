# Plan de Lanzamiento — Agentia Tools

> Versión: 1.0 — septiembre 2026
> Estado: Pre-lanzamiento

---

## 1. Resumen ejecutivo

Agentia Tools es un directorio curado de más de 1.300 herramientas de IA en español, con un recomendador inteligente y comparativas. El lanzamiento inicial es **gratuito** — sin planes de pago — para establecer tráfico, validar el producto y construir una audiencia antes de monetizar con afiliación.

**Datos clave:**
- 1.368 herramientas en la base de datos
- Traducción completa al español (pros, cons, features, use cases)
- Recomendador inteligente con búsqueda vectorial
- Comparativas dinámicas entre herramientas
- Sin dependencias de pago — gratuito para el usuario

---

## 2. Objetivos del lanzamiento

### Semana 1 — Lanzamiento suave (soft launch)
- [ ] Subir código a producción (Vercel)
- [ ] Configurar dominio agentia.tools
- [ ] Verificar SSL, HTTPS, todas las rutas devuelven 200
- [ ] Test en móvil, tablet y desktop
- [ ] Revisar logs de errores en Vercel durante 48h

### Semana 2-4 — Crecimiento inicial
- [ ] Registrar en directorios y agregadores
- [ ] Primeros contenidos en redes sociales
- [ ] Outreach inicial a comunidades hispanas de IA
- [ ] Primera newsletter (si hay email list)

### Mes 2-3 — Monetización inicial
- [ ] Implementar 5-10 enlaces de afiliado prioritarios
- [ ] Primeros ingresos de afiliación
- [ ] Analizar qué herramientas generan más tráfico

---

## 3. Checklist pre-lanzamiento técnico

### DNS y dominio
- [ ] agentia.tools comprado y apuntando a Vercel
- [ ] SSL activo (Vercel lo hace automáticamente)
- [ ] Email hola@agentia.tools configurado (forwarding a gmail)
- [ ] Verificar que todos los subdominios responden

### SEO
- [x] robots.txt ✅
- [x] sitemap.xml ✅
- [x] Meta tags en cada página ✅
- [x] OG image ✅
- [x] Twitter card ✅
- [x] 404 page ✅
- [ ] Google Search Console: verificar e indexar
- [ ] Google Analytics o alternativa privacy-first (Plausible/Fathom)

### Legal
- [x] /privacidad ✅
- [x] /terminos ✅
- [x] /cookies ✅
- [ ] Aviso de cookies (banner en web)
- [ ] Registrar dominio con datos de contacto correctos

### Performance
- [ ] Medir Lighthouse score en producción
- [ ] Optimizar logos que pesan > 50KB
- [ ] Verificar que no hay 404 en recursos estáticos

### Calidad
- [ ] Test end-to-end: search, filtros, recomendación, comparativas
- [ ] Verificar responsive en Safari, Chrome, Firefox
- [ ] Verificar que el toggle EN/ES funciona en todas las páginas
- [ ] Probar en móvil real (no solo responsive de DevTools)

---

## 4. Checklist pre-lanzamiento de contenido

### Página principal
- [ ] Copy del hero revisado por Sergio
- [ ] Herramientas destacadas actualizadas (no hardcoded de hace meses)
- [ ] CTA claro — qué quieres que haga el usuario?

### Recomendador
- [ ] Mensajes de ejemplo funcionan
- [ ] Flujo de wizard completo sin errores
- [ ] Respuesta de IA legible y útil

### Comparativas
- [ ] Al menos 3 comparativas predefinidas visibles
- [ ] Selección múltiple de herramientas funcional

### Página de precios
- [x] Landing "Próximamente" ✅
- [ ] Cuando se active: textos legales revisados

---

## 5. Checklist pre-lanzamiento de marketing

### Redes sociales
- [ ] Cuenta de X/Twitter creada: @AgentiaTools
- [ ] Cuenta de LinkedIn creada
- [ ] Post de lanzamiento preparado
- [ ] 3-5 posts de contenido educativo programados

### Outreach inicial
- [ ] Identificar 20 comunidades españolas de IA/tech en Reddit, Discord, Telegram
- [ ] Primer mensaje de lanzamiento preparado (no spam)
- [ ] Contactar a 5-10 influencers/creadores de contenido IA en español

### Directorios
- [ ] Registrar en Product Hunt (el día del lanzamiento)
- [ ] Registrar en alternativeTo.net
- [ ] Registrar en directorios españoles de startups/productos

### Nota de prensa / comunicación
- [ ] Comunicado de lanzamiento (300-500 palabras)
- [ ] Lista de 10 periodistas/blogueros de tecnología en español
- [ ] Enviar nota cuando haya 500+ visitas/día

---

## 6. Timeline de lanzamiento

```
Semana -1 (antes del lanzamiento)
├── Revisión final de código y contenido
├── Configurar Vercel + dominio
├── Testing completo
└── Preparar assets de marketing

Día 0 — Lanzamiento
├── Deploy a producción
├── Publicar en Product Hunt
├── Post de lanzamiento en X + LinkedIn
├── Outreach a comunidades
└── Monitorizar errores durante 48h

Semana 1
├── Corregir bugs reportados por usuarios
├── Primeros feedbacks
└── Empezar a responder en redes

Semana 2-4
├── Analizar datos de Google Search Console
├── Ajustar SEO según datos
├── Implementar primeros 5 programas de afiliado
└── Primera newsletter

Mes 2
├── Revisión de métricas
├── Ajustar estrategia de contenidos
├── Activar programas de afiliado restantes
└── Empezar a medir ingresos de afiliación
```

---

## 7. Responsabilidades

| Tarea | Responsable | Notas |
|-------|-------------|-------|
| Deploy a producción | Sergio | Cuenta Vercel |
| Configurar dominio | Sergio | Proveedor DNS |
| Outreach comunidades | Sergio | Comunicación directa |
| Contenido redes sociales | Sergio | Copy y publicaciones |
| Nota de prensa | Sergio | Envío a medios |
| Seguimiento de afiliados | Sergio | Registro en programas |

---

## 8. Herramientas y cuentas necesarias

| Servicio | Cuenta necesaria | Estado |
|----------|-----------------|--------|
| Vercel | vercel.com | ✅ Proyecto creado |
| Dominio agentia.tools | Registrador | ❓ Por confirmar |
| Google Search Console | google.com/webmasters | ❌ No configurado |
| Product Hunt | producthunt.com | ❌ Crear cuenta |
| X/Twitter | @AgentiaTools | ❌ Crear cuenta |
| LinkedIn | Página de empresa | ❌ Crear página |
| Plausible Analytics | plausible.io | Recomendado (privacy-first) |

---

## 9. Métricas de éxito (primeros 30 días)

| Métrica | Objetivo |
|---------|----------|
| Visitas únicas | 1.000 |
| Usuarios registrados/email | 50 |
| Herramientas recomendadas | 100 |
| Compartidos en redes | 20 |
| Backlinks conseguidos | 5 |
| Ingresos afiliación | > $0 |

---

## 10. Gestión de riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|-------------|---------|------------|
| Dominio no disponible | Baja | Alto | Verificar antes del lanzamiento |
| Errors en producción | Media | Alto | Monitoring 48h post-deploy |
| Sin tracción inicial | Media | Medio | Outreach proactivo |
| Contenido obsoleto (precios) | Alta | Bajo | Añadir disclaimer "datos abril 2024" |
| Problemas legales (cookies) | Baja | Alto | Banner de cookies |
