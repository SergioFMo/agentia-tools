# PLAN COMPLETO: Reparación de Traducciones EN→ES
## Agentia Tools — Auditoría y Reparación

---

## 1. DIAGNÓSTICO REAL (1.000 tools analizadas × 1.338 total)

| Campo | Limpio ES ✓ | HÍBRIDO EN ⚠️ | PREFIJO ⚠️ | VACÍO | TOTAL EN orig |
|-------|------------|--------------|-----------|-------|--------------|
| `tagline_es` | 981 (98%) | — | — | 19 | ~1.338 |
| `description_es` | 993 (99%) | — | — | 7 | ~1.342 |
| `pros_es` | **550 (55%)** | **428 (43%)** | 10 (1%) | 12 | ~1.348 |
| `cons_es` | **608 (61%)** | **374 (37%)** | 6 (1%) | 12 | ~1.348 |
| `features_es` | **247 (25%)** | **722 (72%)** | 8 (1%) | 23 | ~1.348 |
| `use_cases_es` | **144 (14%)** | **754 (75%)** | 0 | 102 | ~1.348 |

### Problemas identificados:

**HÍBRIDO EN (lo más grave):** Arrays `pros_es`/`cons_es`/`features_es`/`use_cases_es` que contienen items en inglés puro. Ejemplo:
```
pros_es = [
  "Time-Saving: Reduce drásticamente...",  ← HÍBRIDO (etiqueta EN + contenido ES)
  "Ease of Use: Interfaz simple...",       ← HÍBRIDO
]
```

**PREFICIO EN:** Items con formato `"Beneficio:..."` o `"Feature:..."` — el sistema original de traducción usó prefijos EN.

**DESCRIPCIÓN HÍBRIDA (Summify):**
```
description_es = "Summify is an herramienta impulsada por IA marketing tool..."
                  ↑ Esto NO es español limpio
```

---

## 2. CAUSA RAÍZ

Los campos `features` y `use_cases` NUNCA fueron traducidos al español correctamente. Fueron:
- Copiados directamente de `features` EN → `features_es` (contenido EN intacto)
- `use_cases_es` quedó vacío o con copia EN sin traducir

Los campos `pros` y `cons` fueron traducidos con MiniMax pero la IA preservó labels EN como `"Time-Saving:"` en lugar de cambiarlos a `"Ahorro de tiempo:"`.

---

## 3. PLAN DE REPARACIÓN

### Fase 1: Scripts de recomposición por campo

Para cada campo (`pros`, `cons`, `features`, `use_cases`):
1. Para cada tool: leer array EN original
2. Traducir cada item individual al ES limpio (label ES + contenido ES)
3. Guardar en BD como `*_es`

### Fase 2: Método — MiniMax en lotes

- **Entrada:** Arrays EN del campo `X` de 15 tools (para evitar rate limit)
- **Prompt:** "Translate to Spanish. Keep labels concise. Return JSON array."
- **Salida:** Array ES traducido en un solo UPDATE
- **Pausa:** 1.5s entre lotes de 15
- **Checkpoint:** Cada tool al terminar (sobrevive a muerte del proceso)
- **ETA total:** ~20-30 min por campo × 4 campos = **2-3 horas**

### Fase 3: Orden de ejecución

```
1. features_es   (722 híbridas) ← EMPEZAR AQUÍ (más urgente)
2. use_cases_es   (754 híbridas)
3. pros_es        (428 híbridas)
4. cons_es        (374 híbridas)
5. description_es (revisar caso Summify híbrido)
```

### Fase 4: Verificación post-ejecución

- Auditoría final con script `audit-all-fields.cjs`
- Mismo código que diagnóstico — debe dar >95% limpio en todos los campos

---

## 4. ESTIMACIÓN DE COSTES

- 4 campos × ~1.338 tools = ~5.352 items de texto
- MiniMax: ~$0.30-0.50 por 1.000 items
- **Total estimado: <$3** (incluye reintentos)

---

## 5. LO QUE YA ESTÁ BIEN (no tocar)

- ✅ `tagline_es` — 98% limpio
- ✅ `description_es` — 99% limpio (pequeños hîbridos residuales)
- ✅ `best_for_es` — 91% traducido (114 null = no había EN original)
- ✅ `target_audience_es` — bien según análisis anterior
- ✅ `pros_es` reparados parcialmente (55% limpios)

---

## 6. ANTES DE LANZAR

Confirmar con Sergio:
1. ¿Ejecutar los 4 scripts de golpe o uno a uno (verificando entre cada)?
2. ¿Hacer commit incremental entre fases o solo al final?
3. ¿Prioridad: `features` → `use_cases` → `pros` → `cons` o diferente?
