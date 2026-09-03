# Mejoras para el Recomendador de Agentia Tools

> Análisis y hoja de ruta — septiembre 2026

---

## Estado actual

El recomendador funciona con búsqueda vectorial (Qwen3-Embedding-8B via OpenRouter → pgvector en Supabase).
La infraestructura está correcta. El problema es que **no es aún una herramienta profesional fiable**.

---

## Diagnóstico: qué separa un recomendador útil de uno que la gente usa una vez y no vuelve

### 1. Explicabilidad — "Por qué esta herramienta"
Ahora: score de similitud pero sin rationale.
Un buen recomendador explica: *"Te recomiendo Midjourney porque para generación de imágenes con calidad profesional, tiene la comunidad más activa y integrates bien con Discord."*
Esto se hace extrayendo los features relevantes del match y mostrándolos como rationale.

**Estado**: ❌ No implementado. **Dificultad**: Media.

### 2. Sistema de feedback
- **Explícito**: botón "No era útil" / "Útil" → entrena el sistema
- **Implícito**: click en la herramienta, tiempo en web, comparaciones que se hacen

Sin feedback no hay mejora iterativa.

**Estado**: ❌ No implementado. **Dificultad**: Alta — necesita persistencia de señales en Supabase.

### 3. Perfil de usuario persistente
Ahora es stateless — cada búsqueda parte de cero.
Un profesional quiere: guardar queries favoritas, ver historial, marcar herramientas como "ya la conozco" / "descartada".

**Estado**: ❌ No implementado. **Dificultad**: Media-alta — requiere auth o localStorage.

### 4. Filtros duros (no solo semánticos)
La búsqueda vectorial encuentra cosas *parecidas*. Un profesional necesita:
- **Presupuesto máximo**: "herramientas hasta 50€/mes"
- **API obligatoria**: "tiene que tener API"
- **Idiomas soportados**: "funciona en español"
- **Tipo de licencia**: "open source only"

Esto es filtrado booleano sobre los resultados vectoriales — los campos ya existen en BD.

**Estado**: ⚠️ Campos existen, no se exponen en UI. **Dificultad**: Baja-media.

### 5. Precios y datos reales
Los precios son estimaciones de abril 2024. Un directorio profesional necesita:
- Precios actualizados (scraping periódico)
- Comparación de pricing entre herramientas similares

**Estado**: ❌ Precios obsoletos. **Dificultad**: Muy alta.

### 6. Social proof real
Ahora los votes_count son inventados (5 votos en 5 herramientas).
Un sistema profesional necesita: votación real de usuarios de Agentia, reviews verificados.

**Estado**: ❌ Inventado. **Dificultad**: Alta.

### 7. "Best for" específico
El campo `best_for` está vacío en la BD (todas NULL).
Llenarlo con datos reales de uso categorizado cambiaría completamente la utilidad.

**Estado**: ❌ Vacío. **Dificultad**: Media — se puede inferir de use_cases con script LLM.

---

## Priorización

| # | Mejora | Impacto | Esfuerzo | Estado |
|---|--------|---------|----------|--------|
| 1 | **Filtros duros** (precio, API, idioma) | Alto | Bajo | ▶ En desarrollo |
| 2 | **Rationale/explicabilidad** | Alto | Medio | ▶ En desarrollo |
| 3 | **Votación real** | Alto | Alto | Pendiente |
| 4 | **Best_for inferido** | Medio | Medio | Pendiente |
| 5 | **Perfil persistente** | Medio | Alto | Pendiente |
| 6 | **Feedback implícito** | Medio | Alto | Pendiente |
| 7 | **Precios actualizados** | Muy alto | Muy alto | Largo plazo |

---

## Implementación en curso

### Mejora 1: Filtros duros
**Campos disponibles en BD:**
- `pricing_type`: 'freemium' | 'paid' | 'open-source' | 'contact-for-price'
- `api_available`: boolean
- `supported_languages`: array (si existe en schema)
- `price_monthly`: número (estimado, unreliable)

**UI propuesta**: Panel lateral en el wizard con:
- Toggle "Solo gratuitas"
- Toggle "Solo con API"
- Selector de precio máximo (slider 0-500€/mes)
- Selector de tipo (Freemium / Paid / Open Source)

**Arquitectura**: El filtrado es post-vector-search. Se aplica a los resultados del embedding match antes de renderizar.

### Mejora 2: Rationale / Explicabilidad
**Cómo**: cuando se muestran las herramientas recomendadas, extraer 2-3 features que coincidan con la query del usuario.
- Query: "herramienta para crear imágenes con IA"
- Rationale: "Generación de imágenes de alta calidad", "Integración con Discord", "Comunidad activa de usuarios"

**Implementación**: usando embeddings de features (ya existen en los tool embeddings o se generan con un segundo embedding pass sobre los features de cada herramienta).

---

## Bug conocido: "Comparar herramientas" no pasa las herramientas seleccionadas

**Síntoma**: desde el recomendador, al seleccionar herramientas y clicar "Comparar herramientas", la página de comparación abre pero no tiene las herramientas pre-seleccionadas.

**Causa**: bajo investigación.

**Solución**: bajo desarrollo.
