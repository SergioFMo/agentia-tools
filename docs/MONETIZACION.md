# Plan de Monetización — Agentia Tools

> Versión: 1.0 — septiembre 2026

---

## 1. Modelo actual

**Gratuito para el usuario. Sin cuentas. Sin datos.**

El producto es el directorio y el recomendador. Los ingresos vendrán exclusivamente de afiliación.

---

## 2. Fuentes de ingreso

### 2.1 Afiliación (primaria — mes 1-3)
Ingresos por recomendar herramientas de terceros. El usuario hace clic en el enlace → se registra cookie → recibe comisión si se suscribe o compra.

**Ventajas:**
- No requiere infraestructura propia
- Ingresos pasivos (recurrentes mientras el usuario permanezca suscrito)
- Sin fricción para el usuario
- Sin responsabilidad de soporte o producto

**Desventaja:**
- Dependencia de programas de terceros
- Comisiones variables e impredecibles

### 2.2 Marketplace de prompts (futuro — mes 4+)
Venta de packs de prompts optimizados para herramientas específicas.

**Estado:** No implementado. Considerar cuando haya tráfico de 5.000+ UV/mes.

### 2.3 Listados destacados (futuro — mes 4+)
Herramientas que pagan por aparecer en posiciones destacadas del directorio.

**Estado:** No implementado. Considerar cuando haya tráfico de 10.000+ UV/mes.

### 2.4 Sponsored content (futuro — mes 6+)
Reviews patrocinados de herramientas nuevas.

**Estado:** No implementado. Considerar cuando haya autoridad de marca.

---

## 3. Estrategia de afiliación

### Fase 1 — Programas prioritarios (mes 1-2)

Registrarse en los 10 programas de mayor potencial. Implementar los enlaces en la BD.

| # | Herramienta | Comisión típica | facilidad | Prioridad |
|---|------------|---------------|-----------|-----------|
| 1 | **Canva** | 50% primer año | Muy fácil | 🔴 Alta |
| 2 | **Jasper** | 30% recurrente | Fácil | 🔴 Alta |
| 3 | **ElevenLabs** | 20% recurrente | Fácil | 🔴 Alta |
| 4 | **HeyGen** | 20% recurrente | Fácil | 🔴 Alta |
| 5 | **HubSpot** | 30% recurrente | Medio | 🟡 Media |
| 6 | **ClickUp** | 30% recurrente | Fácil | 🟡 Media |
| 7 | **Surfer SEO** | 30% recurrente | Fácil | 🟡 Media |
| 8 | **Synthesia** | 20% recurrente | Fácil | 🟡 Media |
| 9 | **Windsurf** | 30% recurrente | Fácil | 🟡 Media |
| 10 | **Perplexity Pro** | 40% recurrente | Fácil | 🟡 Media |

### Fase 2 — Programas secundarios (mes 2-3)

| # | Herramienta | Comisión típica |
|---|------------|---------------|
| 11 | **Copy.ai** | 30% recurrente |
| 12 | **Rytr** | 30% recurrente |
| 13 | **Writesonic** | 20% recurrente |
| 14 | **Murf AI** | 20% recurrente |
| 15 | **Runway** | 20% recurrente |
| 16 | **Lovable** | 30% recurrente |
| 17 | **Looka** | 50% primer año |
| 18 | **Notion AI** | 50% primer año |
| 19 | **Zapier** | 30% recurrente |
| 20 | **Semrush** | $200-500/sale |

### Fase 3 — Herramientas de nicho (mes 3+)

Revisar el directorio y añadir programas de herramientas por categoría que tengan tráfico.

---

## 4. Implementación técnica

### 4.1 Reemplazar website_url por enlaces de afiliado

La base de datos tiene `website_url` para cada tool. El plan:

1. Registrarse en el programa de afiliado → obtener enlace con tracking tag
2. En la BD, guardar `affiliate_url` (nuevo campo)
3. En la UI, si existe `affiliate_url` → usar ese enlace; si no → usar `website_url`

```sql
-- Añadir columna a la tabla tools
ALTER TABLE tools ADD COLUMN affiliate_url TEXT;
```

### 4.2 Dashboard de seguimiento

Crear un dashboard simple paratrackear:

| Métrica | Cómo |
|---------|------|
| Clics en enlaces de afiliado | Google Analytics (evento) o simple contador en BD |
| Conversiones | Panel del programa de afiliado |
| Ingresos | Suma de pagos recibidos |
| CTR por herramienta | Clics / visitas a tool detail |

### 4.3 Disclaimer de afiliación

Añadir texto en el footer de la web:

> *"Algunos enlaces de esta página son de afiliado. Esto significa que podemos recibir una comisión si realizas una compra, sin ningún coste adicional para ti. Nuestras recomendaciones son independientes."*

---

## 5. Estimación de ingresos

### Escenario conservador (mes 1-3)

| Concepto | Valor |
|----------|-------|
| Visitas únicas/mes | 500 |
| Clics en enlaces (10%) | 50 |
| Conversión (2%) | 1 |
| Ticket medio ($30/mes × 12 meses) | $360/año |
| Comisión media (25%) | $90/año |
| **Ingresos mensuales medios** | **$7.5/mes** |

### Escenario moderado (mes 3-6)

| Concepto | Valor |
|----------|-------|
| Visitas únicas/mes | 2.000 |
| Clics en enlaces (10%) | 200 |
| Conversión (3%) | 6 |
| Ticket medio ($30/mes × 12 meses) | $360/año |
| Comisión media (25%) | $90/año |
| **Ingresos mensuales medios** | **$45/mes** |

### Escenario optimista (mes 6-12)

| Concepto | Valor |
|----------|-------|
| Visitas únicas/mes | 10.000 |
| Clics en enlaces (10%) | 1.000 |
| Conversión (5%) | 50 |
| Ticket medio ($30/mes × 12 meses) | $360/año |
| Comisión media (25%) | $90/año |
| **Ingresos mensuales medios** | **$375/mes** |

---

## 6. Roadmap de monetización

```
Mes 1-2
├── Registrar en 10 programas prioritarios
├── Implementar affiliate_url en BD
├── Añadir disclaimer en web
├── Primeras comisiones (> $0)
└── Tracking básico con GA events

Mes 3-4
├── Registrar en 20 programas secundarios
├── Analizar qué herramientas generan más clics
├── Optimizar placement de enlaces más rentables
└── Ingresos objetivo: $30-50/mes

Mes 5-6
├── Añadir listados destacados (pago por aparecer)
├── Marketplace de prompts (si hay tráfico)
├── Ingresos objetivo: $100-200/mes
└── Considerar primer patrocinador

Mes 7-12
├── Escalar según datos reales
├── Negociar deals directos con herramientas
├── Ingresos objetivo: $300-500/mes
└── Evaluar si merece montar LTD ( lifetime deal)
```

---

## 7. Disclaimer legal de afiliación

### Texto para la web

```
Aviso de afiliación: Algunos de los enlaces de esta página son de afiliado. 
Si realizas una compra a través de ellos, podemos recibir una comisión sin ningún 
coste adicional para ti. Las opiniones y recomendaciones de Agentia Tools son 
independientes y no están influenciadas por relaciones comerciales.
```

### Texto para RRSS

```
⚠️ Nota: este post contiene enlaces de afiliado. Si compras a través de ellos, 
recibimos una pequeña comisión sin coste para ti. Nuestras recomendaciones 
son independientes.
```

---

## 8. Gestión de programas de afiliado

### Plataformas para gestionar varios programas

| Plataforma | Qué hace | Coste |
|------------|---------|-------|
| **Awin** | Red de afiliados global (Canva, Jasper, etc.) | Gratis para publishers, 30% de comisión del anunciante |
| **ShareASale** | Red con muchos programas SaaS | Gratis para publishers |
| **CJ Affiliate** | Red enterprise | Gratis para publishers |
| **Directo** | Registrarte directamente en cada programa | Gratis |

**Recomendación:** Registrarse directamente en los 10 programas prioritarios (más sencillo) y luego evaluar si Awin merece la pena para gestionar varios desde un solo panel.

### Seguimiento de pagos

Crear tabla simple en Sheets:

| Fecha | Programa | Ventas | Comisión | Estado | Notas |
|-------|---------|--------|----------|--------|-------|
| 01/09 | Canva | 2 | $24 | Pendiente | |
| 01/09 | Jasper | 0 | $0 | — | |
