#!/usr/bin/env python3
"""Translate and update tools in Supabase - Manual translations"""
import os
import json
import urllib.request
import time

# Get env values
env_path = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.env.local'
with open(env_path, 'r') as f:
    content = f.read()

service_role_key = None
for line in content.split('\n'):
    if line.startswith('SUPABASE_SERVICE_ROLE_KEY='):
        service_role_key = line.split('=', 1)[1]
        break

supabase_url = None
for line in content.split('\n'):
    if line.startswith('NEXT_PUBLIC_SUPABASE_URL='):
        supabase_url = line.split('=', 1)[1]
        break

# Manual Spanish translations
tools_data = {
    "42e76cd0-b1a3-4feb-8cff-1c078f9b5701": {
        "name": "Comet",
        "description_es": "Comet es un navegador de nueva generación desarrollado por Perplexity que convierte la navegación en una experiencia inteligente y adaptativa. Combina capacidades de IA agéntica con una interfaz Chromium familiar para automatizar tareas complejas de múltiples pasos.",
        "features_es": [
            "Automatización de Tareas Agénticas: Automatiza acciones de múltiples pasos, incluyendo investigación de productos y compras, programación de reuniones y gestión del correo electrónico.",
            "Consciencia Contextual Entre Pestañas: Mantiene memoria a través de pestañas y sesiones de navegación, permitiendo a los usuarios continuar tareas sin reintroducir información.",
            "Herramientas de Productividad Integradas: Se conecta con Gmail, Google Calendar y Google Drive, permitiendo a los usuarios completar tareas de comunicación y programación dentro del navegador.",
            "Compatibilidad con Chromium: Construido sobre Chromium, soporta extensiones de Chrome, importación de marcadores y políticas empresariales para una adopción sencilla.",
            "Seguridad de Grado Empresarial: Proporciona cumplimiento con estándares SOC 2, HIPAA y GDPR, asegurando que la información sensible se gestione de forma segura.",
            "Eficiencia de Tiempo: Reduce la necesidad de manejo manual de tareas, ahorrando horas en flujos de trabajo repetitivos.",
            "Continuidad Contextual: Preserva el contexto a través de actividades de navegación, minimizando interrupciones y sobrecarga de pestañas.",
            "Inteligencia Proactiva: Ofrece recordatorios y sugerencias que ayudan a mantener las tareas en curso.",
            "Preparado para Empresas: Satisface rigurosos requisitos de cumplimiento, haciéndolo adecuado para empresas con altas necesidades de seguridad de datos.",
            "Familiaridad del Usuario: Mantiene el diseño y estructura de navegadores Chromium tradicionales, reduciendo la curva de aprendizaje."
        ]
    },
    "4300ee65-ac33-4882-bbea-a7f6f78e5473": {
        "name": "GravityWrite",
        "description_es": "GravityWrite es una herramienta de creación de contenido con IA de vanguardia diseñada para transformar la forma en que empresas y profesionales de marketing crean contenido de alta calidad de manera eficiente.",
        "features_es": [
            "Generación de Contenido Versátil: GravityWrite puede producir desde publicaciones de blog y copias de anuncios hasta correos electrónicos y actualizaciones de redes sociales.",
            "Tecnología de IA Avanzada: Utiliza algoritmos sofisticados de IA para generar contenido de alta calidad y atractivo que resuena con audiencias específicas.",
            "Interfaz Fácil de Usar: Diseñado con la simplicidad en mente, permite a los usuarios navegar y crear contenido sin esfuerzo.",
            "Soporte Multi-Idioma: Ofrece capacidades de creación de contenido en múltiples idiomas, ampliando la aplicabilidad de la herramienta a nivel global.",
            "Ahorro de Tiempo: Reduce significativamente el tiempo dedicado a la creación de contenido.",
            "Rentable: Más económico que contratar escritores profesionales, especialmente para necesidades de contenido en masa.",
            "Altamente Personalizable: Se adapta a varios estilos y requisitos de contenido con facilidad.",
            "Optimización SEO: Ayuda a crear contenido optimizado para motores de búsqueda, mejorando la visibilidad en línea.",
            "Curva de Aprendizaje: Los nuevos usuarios pueden necesitar tiempo para comprender completamente todas las funcionalidades.",
            "Dependencia de Conectividad a Internet: Requiere una conexión estable a internet para un rendimiento óptimo."
        ]
    },
    "433f19f8-c958-41fe-831d-a3479ace6980": {
        "name": "BrandWell",
        "description_es": "BrandWell es una plataforma integral impulsada por IA diseñada para facilitar el crecimiento y desarrollo de marcas. Ofrece una suite de herramientas para creación de contenido, optimización y análisis de tráfico.",
        "features_es": [
            "Asistente de Escritura WriteWell: Esta función soporta una amplia gama de formatos de contenido, desde publicaciones de blog hasta libros electrónicos, proporcionando a los profesionales de marketing una herramienta robusta para crear contenido atractivo y original.",
            "Inteligencia de Contenido RankWell: Entrega artículos extensos basados en investigación diseñados para aumentar el tráfico y los ingresos, completos con grafos de conocimiento para una comprensión integral del contexto de la marca.",
            "TrafficID: Permite a los usuarios convertir tráfico del sitio web en leads sin formularios de suscripción, proporcionando información detallada del visitante.",
            "Suite de Inteligencia de Contenido: Ofrece investigación de palabras clave, agrupación de temas y auditorías de optimización, reemplazando múltiples herramientas con una suite eficiente.",
            "Eficiencia de Tiempo: Automatiza la creación y optimización de contenido, reduciendo significativamente el tiempo requerido para tareas de marketing de contenido.",
            "Rentable: Al integrar múltiples herramientas en una plataforma, BrandWell reduce la necesidad de software adicional, recortando costos.",
            "Interfaz Fácil de Usar: Diseñada con una interfaz intuitiva, haciéndola accesible para usuarios con varios niveles de experiencia técnica.",
            "Características Integrales: Proporciona una amplia gama de herramientas que catering a todos los aspectos de creación y optimización de contenido, mejorando el crecimiento general de la marca.",
            "Curva de Aprendizaje Inicial: Los usuarios pueden necesitar tiempo para familiarizarse con las extensas funciones que ofrece BrandWell.",
            "Integración Limitada: Si bien es integral, puede no integrarse sin problemas con todas las aplicaciones de terceros."
        ]
    },
    "435d39ef-9af2-43cc-8986-eee4d30d8183": {
        "name": "Nominal",
        "description_es": "Nominal está revolucionando el campo de la gestión financiera a través de su automatización de IA de vanguardia. Diseñado para simplificar los procesos de consolidación, cierre y reporting financiero.",
        "features_es": [
            "Consolidación Financiera: Ejecuta la consolidación de finanzas de múltiples entidades con un solo clic, facilitando la gestión de estructuras financieras complejas.",
            "Flujos de Trabajo Generativos: Utiliza IA para convertir lógica de negocio en flujos de trabajo accionables, reduciendo significativamente la necesidad de intervención manual y recursos de TI.",
            "Gestión de Cierre: Acelera los procesos de cierre de fin de mes con collation y análisis de datos impulsado por IA, convirtiendo lo que solía ser caótico en ejecuciones ordenadas y oportunas.",
            "Lago de Datos Financieros: Accede a un enfoque revolucionario para la gestión de datos que asegura que toda la información financiera sea precisa, oportuna y fácilmente accesible.",
            "Ganancias de Eficiencia: Reduce dramáticamente el tiempo requerido para reporting y consolidación financiera.",
            "Reducción de Errores: Minimiza errores humanos a través de flujos de trabajo automatizados y verificaciones impulsadas por IA.",
            "Escalabilidad: Se adapta fácilmente para cumplir con las necesidades de empresas en crecimiento, manejando demandas incrementadas sin recursos adicionales.",
            "Cumplimiento y Seguridad: Asegura cumplimiento con regulaciones y estándares financieros, respaldado por robustos protocolos de seguridad.",
            "Curva de Aprendizaje Inicial: Los nuevos usuarios pueden requerir tiempo para comprender completamente las capacidades y configuración de la plataforma.",
            "Dependencia de Infraestructura Digital: Depende fuertemente de que los sistemas digitales existentes estén al nivel para una integración fluida."
        ]
    },
    "43b259c4-50fa-41df-86bf-bcc16b8fcab8": {
        "name": "ToolSpend",
        "description_es": "ToolSpend se centra en una pregunta fundamental: dónde se está gastando realmente el dinero en IA y SaaS. Conecta a los usuarios con los precios y el gasto de proveedores de IA para optimizar costos.",
        "features_es": [
            "Panel Unificado de Gastos en IA y SaaS: Agrega costos, uso y suscripciones a través de múltiples proveedores de IA y herramientas SaaS generales en una sola vista, hasta nivel de modelo, proyecto o clave API.",
            "Seguimiento y Pronóstico de Costos en Tiempo Real: Actualiza los gastos continuamente y proyecta facturas de fin de mes basándose en el uso actual, ayudando a los equipos a evitar sorpresas de facturas elevadas por cargas de trabajo LLM intensivas.",
            "Detección de Uso, Asientos y Duplicados: Detecta licencias subutilizadas, asientos 'fantasma' y herramientas superpuestas entre equipos para que las organizaciones puedan consolidar proveedores y reducir el exceso.",
            "Alertas de Anomalías y Picos: Utiliza análisis para detectar tormentas de reintentos, prompts rotos, trabajos desbocados o patrones de gasto inusuales y alerta a los equipos lo suficientemente temprano para intervenir.",
            "Recomendaciones de Ahorro en Costos de IA: Sugiere alternativas de modelos más baratos, identifica uso ineficiente y puede señalar computación inactiva (como GPUs sin usar) que deberían pausarse.",
            "Arquitectura con Seguridad Primero: Opera con conexiones de solo lectura a proveedores y datos financieros, con encriptación y prácticas SOC 2 Tipo II dirigidas a una tranquilidad de 'nivel bancario'.",
            "Visibilidad Clara de IA y SaaS: Da a finanzas, ingeniería y liderazgo una imagen granular compartida de dónde va el dinero en IA y SaaS.",
            "Reducción Práctica de Costos: Identificar asientos inactivos, herramientas redundantes y uso desperdiciado puede recuperar rápidamente presupuesto significativo.",
            "Sistema de Alerta Temprana: Las alertas y pronósticos en tiempo real reducen las probabilidades de sorpresas en facturas por la rápida adopción de LLM.",
            "Ideal para Equipos Multi-Proveedor: Particularmente útil para organizaciones que manejan varios proveedores de IA, modelos y equipos internos.",
            "Postura de Seguridad: El acceso de solo lectura y fuertes prácticas de seguridad suit a empresas sensibles al riesgo que aún quieren análisis detallados."
        ]
    }
}

# Update Supabase for each tool
for tool_id, data in tools_data.items():
    update_url = f"{supabase_url}/rest/v1/tools?id=eq.{tool_id}"
    
    update_data = {
        "description_es": data["description_es"],
        "features_es": data["features_es"],
        "updated_at": "now()"
    }
    
    req = urllib.request.Request(
        update_url,
        data=json.dumps(update_data).encode('utf-8'),
        method='PATCH'
    )
    req.add_header('apikey', service_role_key)
    req.add_header('Authorization', f'Bearer {service_role_key}')
    req.add_header('Content-Type', 'application/json')
    req.add_header('Prefer', 'return=minimal')
    
    try:
        with urllib.request.urlopen(req) as response:
            print(f"Updated {data['name']} ({tool_id})")
    except urllib.error.HTTPError as e:
        print(f"Error updating {data['name']}: {e.code} - {e.read().decode()[:200]}")
    except Exception as e:
        print(f"Error updating {data['name']}: {e}")

# Save LAST_ID
last_id_file = '/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.last_translate_id'
with open(last_id_file, 'w') as f:
    f.write("43b259c4-50fa-41df-86bf-bcc16b8fcab8")

print("\nTranslated 5 tools. Last ID: 43b259c4-50fa-41df-86bf-bcc16b8fcab8")