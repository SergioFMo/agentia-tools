#!/usr/bin/env node
'use strict';

/**
 * fix-untranslated.cjs
 * 
 * Fixes tools where pros_es === pros (exact copy = untranslated)
 * Also fixes partially translated ones like "Ahorro de Tiempo: Claims to save..."
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Comprehensive phrase translator
const PHRASES = {
    // PROS prefixes
    "Enhanced Customer Experience": "Mejor Experiencia del Cliente",
    "Operational Efficiency": "Eficiencia Operacional",
    "Scalability": "Escalabilidad",
    "Data-Driven Insights": "Insights Basados en Datos",
    "Massive regulatory coverage": "Cobertura regulatoria masiva",
    "Huge time savings": "Enorme ahorro de tiempo",
    "Human-centered AI": "IA Centrada en Humanos",
    "Workflow-friendly": "Amigable con flujos de trabajo",
    "Efficiency Gains": "Ganancias de Eficiencia",
    "Customizable Content": "Contenido Personalizable",
    "Resource-Rich Platform": "Plataforma Rica en Recursos",
    "Stress Reduction": "Reducción del Estrés",
    "Collaborative Opportunities": "Oportunidades de Colaboración",
    "Enhanced Efficiency": "Mayor Eficiencia",
    "Cost Reduction": "Reducción de Costos",
    "User-Friendly Interface": "Interfaz Fácil de Usar",
    "Time-Saving": "Ahorro de Tiempo",
    "Intuitive Search Function": "Función de Búsqueda Intuitiva",
    "Customization": "Personalización",
    "Growth Potential": "Potencial de Crecimiento",
    "Ease of Use": "Facilidad de Uso",
    "Increased Accuracy": "Mayor Precisión",
    "Advanced Technology": "Tecnología Avanzada",
    "Comprehensive Features": "Características Completas",
    "Flexibility": "Flexibilidad",
    "High Quality": "Alta Calidad",
    "Fast Processing": "Procesamiento Rápido",
    "Real-time Analytics": "Analítica en Tiempo Real",
    "AI-Powered": "Potenciado por IA",
    "Seamless Integration": "Integración Sin Interrupciones",
    "Automation": "Automatización",
    "Collaboration": "Colaboración",
    "Security": "Seguridad",
    "Reliability": "Fiabilidad",
    "Scalable Solution": "Solución Escalable",
    "User Accessibility": "Accesibilidad para el Usuario",
    "Quick Creation Process": "Proceso de Creación Rápido",
    "Innovation in Music": "Innovación en música",
    "Community and Collaboration": "Comunidad y colaboración",
    "Creative Limitations": "Limitaciones Creativas",
    "Dependency on Technology": "Dependencia de la Tecnología",
    "Variety of Outputs": "Variedad de Resultados",
    "Enhanced Security": "Seguridad Mejorada",
    "Wide-Ranging Applications": "Aplicaciones de Amplio Alcance",
    "High Accuracy Rates": "Tasas de Alta Precisión",
    "Initial Skepticism": "Escepticismo Inicial",
    "Limited Context": "Contexto Limitado",
    "Potential Privacy Concerns": "Preocupaciones Potenciales de Privacidad",
    "Increased Decision Speed": "Mayor Velocidad de Decisión",
    "Predictive Power": "Poder Predictivo",
    "No-code automation": "Automatización sin código",
    "Professional data access": "Acceso a datos profesionales",
    "Good fit for both traders and providers": "Ideal tanto para traders como para proveedores",
    "Enhanced Diagnostic Accuracy": "Precisión Diagnóstica Mejorada",
    "Cost-Effective": "Rentable",
    "Scalable Solutions": "Soluciones Escalables",
    "Complexity in Initial Setup": "Complejidad en la Configuración Inicial",
    "Dependency on Technical Support": "Dependencia del Soporte Técnico",
    "Learning Curve": "Curva de Aprendizaje",
    "Comprehensive Test Generation": "Generación Completa de Pruebas",
    "Cross-Language Support": "Soporte Multiidioma",
    "Free for Individual Developers": "Gratis para Desarrolladores Individuales",
    "Initial Learning Curve": "Curva de Aprendizaje Inicial",
    "Enterprise Features": "Funciones Empresariales",
    "Works on messy real-world websites": "Funciona en sitios web reales desordenados",
    "Built for scale": "Construido para escalar",
    "Good observability": "Buena observabilidad",
    "Clear cost structure": "Estructura de costos clara",
    "Not especially beginner-first": "No especialmente para principiantes",
    "CAPTCHA handling is still limited": "El manejo de CAPTCHA aún está limitado",
    "Public integration detail is fairly light": "El detalle de integración pública es bastante ligero",
    "True Persistent Memory": "Memoria Persistente Verdadera",
    "End-to-End Coverage": "Cobertura de Extremo a Extremo",
    "Mobile-Friendly Workflow": "Flujo de Trabajo Amigable con Móvil",
    "Accountant-Friendly Outputs": "Salidas Amigables para Contadores",
    "US-Centric Focus": "Enfoque Centrado en EE.UU.",
    "AI Still Needs Oversight": "La IA aún necesita supervisión",
    "Less Suited to Complex Entities": "Menos Adecuado para Entidades Complejas",
    "High Accuracy": "Alta Precisión",
    "Privacy Assurance": "Garantía de Privacidad",
    "Limited to Local Devices": "Limitado a Dispositivos Locales",
    "Initial Setup": "Configuración Inicial",
    "Efficiency in Production": "Eficiencia en Producción",
    "No Technical Skills Required": "No Requiere Habilidades Técnicas",
    "Multilingual Support": "Soporte Multilingüe",
    "Limited Creative Control": "Control Creativo Limitado",
    "Dependence on Internet": "Dependencia de Internet",
    "Voice Naturalness": "Naturalidad de la Voz",
    "Action oriented": "Orientado a la acción",
    "Grounded in real assistant behavior": "Basado en comportamiento real de asistentes",
    "Quick feedback vs classic SEO": "Retroalimentación rápida vs SEO clásico",
    "Good fit for marketing teams": "Ideal para equipos de marketing",
    "Deliberately narrow engine set": "Conjunto de motores deliberadamente estrecho",
    "New metrics to interpret": "Nuevas métricas a interpretar",
    "Frictionless access": "Acceso sin fricción",
    "Completely free at the point of use": "Completamente gratis en el punto de uso",
    "Very fast processing": "Procesamiento muy rápido",
    "Clear ethical stance on paper": "Postura ética clara sobre el papel",
    "No guarantee of detector success": "Sin garantía de éxito con detectores",
    "All-in-one Planning": "Planificación Todo en Uno",
    "Strong Value": "Valor Fuerte",
    "Speed": "Velocidad",
    "Personalization": "Personalización",
    "Mobile Friendly": "Amigable con Móvil",
    "Booking Flow Fragmentation": "Fragmentación del Flujo de Reservas",
    "Web-first Experience": "Experiencia Primero en Web",
    "AI Limitations": "Limitaciones de IA",
    "Perfect for crafting AI voice applications": "Perfecto para crear aplicaciones de voz con IA",
    "Capable of handling various media types": "Capaz de manejar varios tipos de medios",
    "High accuracy in noisy environments": "Alta precisión en ambientes ruidosos",
    "Ensures data security": "Garantiza la seguridad de los datos",
    "Primarily accessible through an API": "Accesible principalmente a través de una API",
    "Not the most beginner-friendly option": "No es la opción más amigable para principiantes",
    "All-In-One Environment": "Entorno Todo en Uno",
    "Productivity Gains": "Ganancias de Productividad",
    "AI Assistance For Non-Experts": "Asistencia de IA para No Expertos",
    "Good Fit For AI/ML Teams": "Ideal para Equipos de IA/ML",
    "Uncertain Product Future": "Futuro Incierto del Producto",
    "Migration Effort": "Esfuerzo de Migración",
    "Requires Modern Warehouse": "Requiere Almacén Moderno",
    "All-In-One": "Todo en Uno",
    "Intelligent Automation": "Automatización Inteligente",
    "Advanced Analytics": "Analítica Avanzada",
    "Continuous Updates": "Actualizaciones Continuas",
    "User Empowerment": "Empoderamiento del Usuario",
    "Educational Tool": "Herramienta Educativa",
    "Rapid Prototyping": "Prototipado Rápido",
    "Community Support": "Soporte de la Comunidad",
    "Limited Complexity": "Complejidad Limitada",
    "Data Privacy": "Privacidad de Datos",
    "Internet Dependency": "Dependencia de Internet",
    "Execution focus": "Enfoque en ejecución",
    "High context awareness": "Alta conciencia contextual",
    "Strong integration story": "Fuerte historia de integración",
    "Fast time to value": "Tiempo rápido de valor",
    "Young product risk": "Riesgo de producto joven",
    "Autonomy trade-offs": "Compensaciones de autonomía",
    "Credit-based costs": "Costos basados en créditos",
    "Time Efficiency": "Eficiencia de Tiempo",
    "Increased Sales Potential": "Potencial de Ventas Aumentado",
    "Cost Savings": "Ahorro de Costos",
    "Improved SEO": "SEO Mejorado",
    "Efficiency in Drafting Documents": "Eficiencia en la Redacción de Documentos",
    "Accuracy of Citations": "Precisión de las Citas",
    "User-Friendly Research": "Investigación Fácil de Usar",
    "Enhanced Learning": "Aprendizaje Mejorado",
    "Faster iteration": "Iteración más rápida",
    "Safety for live sites": "Seguridad para sitios en vivo",
    "Developer friendly": "Amigable para desarrolladores",
    "Cross-team friendly": "Amigable para equipos",
    "Newer product": "Producto más nuevo",
    "Technical setup": "Configuración técnica",
    "AI variability": "Variabilidad de IA",
    "Modern sharing channels": "Canales de compartición modernos",
    "Always current data": "Datos siempre actualizados",
    "AI assisted lead handling": "Manejo de prospectos asistido por IA",
    "Team friendly": "Amigable para equipos",
    "Automated Portfolio Management": "Gestión Automatizada de Cartera",
    "Enhanced Risk Mitigation": "Mitigación de Riesgo Mejorada",
    "Customizable Investment Profiles": "Perfiles de Inversión Personalizables",
    "Real-Time Market Responsiveness": "Capacidad de Respuesta en Tiempo Real",
    "Freedom of Expression": "Libertad de Expresión",
    "Versatile Applications": "Aplicaciones Versátiles",
    "User-Centric Design": "Diseño Centrado en el Usuario",
    "Truly free core": "Núcleo verdaderamente gratis",
    "SMB friendly design": "Diseño amigable para PYMES",
    "From strategy to meetings": "De la estrategia a las reuniones",
    "Support built in": "Soporte integrado",
    "Evolving feature set": "Conjunto de características en evolución",
    "Free plan limits": "Límites del plan gratuito",
    "Niche focus": "Enfoque de nicho",
    "Time Efficiency": "Eficiencia de Tiempo",
    "User-Friendly": "Fácil de Usar",
    "Multi-Platform Support": "Soporte Multiplataforma",
    "High Engagement": "Alto Engagement",
    "Initial Learning Curve": "Curva de Aprendizaje Inicial",
    "Limited Manual Control": "Control Manual Limitado",
    "Platform Dependency": "Dependencia de Plataforma",
    "Comprehensive Insights": "Insights Comprensivos",
    "Tailored Recommendations": "Recomendaciones Personalizadas",
    "Visual Appeal": "Apelación Visual",
    "Accessibility": "Accesibilidad",
    "Fast AI Editing": "Edición Rápida con IA",
    "Major Time Savings": "Ahorro de Tiempo Significativo",
    "Enterprise Ready": "Listo para Empresas",
    "High-Quality Output": "Salida de Alta Calidad",
    "Mobile Access": "Acceso Móvil",
    "Limited Power User Controls": "Controles Limitados para Usuarios Avanzados",
    "Browser Reliance": "Dependencia del Navegador",
    "Integration Scope": "Alcance de Integración",
    "Reduced Context Switching": "Reducción del Cambio de Contexto",
    "AI That Sees the Whole Workspace": "IA que Ve Todo el Espacio de Trabajo",
    "Thoughtful Noise Control": "Control de Ruido Pensado",
    "Performance-Oriented Engineering": "Ingeniería Orientada al Rendimiento",
    "Early-Stage Product": "Producto en Etapa Inicial",
    "Integrations Still Emerging": "Integraciones Aún Emergentes",
    "Enterprise Readiness In Progress": "Disponibilidad Empresarial en Progreso",
    "Better investor targeting": "Mejor orientación a inversores",
    "Useful fundraising feedback": "Retroalimentación útil para recolección de fondos",
    "Good access for early-stage teams": "Buen acceso para equipos en etapa inicial",
    "Helpful for founder learning": "Útil para el aprendizaje de fundadores",
    "Some features are still rolling out": "Algunas características aún se están lanzando",
    "Limited direct integrations": "Integraciones directas limitadas",
    "Most relevant for venture-backed startups": "Más relevante para startups con respaldo de capital",
    "User-Friendly": "Fácil de Usar",
    "Free Access": "Acceso Gratuito",
    "Engagement Booster": "Impulsor de Engagement",
    "Versatile Application": "Aplicación Versátil",
    "Platform Limitation": "Limitación de Plataforma",
    "Image Quality": "Calidad de Imagen",
    "Accessibility": "Accesibilidad",
    "Privacy": "Privacidad",
    "User Growth": "Crecimiento del Usuario",
    "No Judgment": "Sin Juicio",
    "Artificiality": "Artificialidad",
    "Emotional Dependency": "Dependencia Emocional",
    "Limited Real-World Impact": "Impacto Real Limitado",
    "Streamlined Workflow": "Flujo de Trabajo Optimizado",
    "Highly Collaborative": "Altamente Colaborativo",
    "Professional Presentation": "Presentación Profesional",
    "Versatile Export Options": "Opciones de Exportación Versátiles",
    "Specialized Use": "Uso Especializado",
    "Dependency on Internet": "Dependencia de Internet",
    "Time Efficiency": "Eficiencia de Tiempo",
    "User-Friendly": "Fácil de Usar",
    "Innovative Features": "Características Innovadoras",
    "Global Reach": "Alcance Global",
    "Initial Learning Curve": "Curva de Aprendizaje Inicial",
    "Limited Third-Party Integration": "Integración Limitada de Terceros",
    "Subscription Cost": "Costo de Suscripción",
    "Data Accuracy": "Precisión de Datos",
    "User Engagement": "Engagement del Usuario",
    "Battery Life": "Duración de la Batería",
    "Water and Dust Resistance": "Resistencia al Agua y Polvo",
    "Price Point": "Punto de Precio",
    "Strong Coding Performance": "Rendimiento Fuerte en Código",
    "Serious Agent Capabilities": "Capacidades Serias de Agentes",
    "Rich Built-in Tools": "Herramientas Integradas Ricas",
    "Flexible Consumption": "Consumo Flexible",
    "Billing Complaints": "Quejas de Facturación",
    "Feature Overload": "Sobrecarga de Características",
    "Regional Gaps": "Brechas Regionales",
    "Enhanced Creativity": "Creatividad Mejorada",
    "Time Efficiency": "Eficiencia de Tiempo",
    "User-Centric Design": "Diseño Centrado en el Usuario",
    "Comprehensive Integration": "Integración Comprensiva",
    "Invite-Only Access": "Acceso por Invitación",
    "Learning Curve": "Curva de Aprendizaje",
    "High realism": "Realismo Alto",
    "Deep feedback": "Retroalimentación Profunda",
    "Role coverage": "Cobertura de Roles",
    "Flexible usage": "Uso Flexible",
    "Limited public detail on extras": "Detalle público limitado sobre extras",
    "No clear integrations advertised": "Sin integraciones claras publicitadas",
    "Human coaching gap": "Brecha de coaching humano",
    "Story-first design": "Diseño primero la historia",
    "Character continuity": "Continuidad de personajes",
    "Reduced tool fatigue": "Reducción de fatiga de herramientas",
    "One-time license": "Licencia de pago único",
    "Desktop-focused experience": "Experiencia enfocada en escritorio",
    "Credit-based usage": "Uso basado en créditos",
    "Limited collaboration tooling": "Herramientas de colaboración limitadas",
    "Fast AI Editing": "Edición Rápida con IA",
    "Major Time Savings": "Ahorro de Tiempo Significativo",
    "Enterprise Ready": "Listo para Empresas",
    "High-Quality Output": "Salida de Alta Calidad",
    "Mobile Access": "Acceso Móvil",
    "Limited Power User Controls": "Controles Limitados para Usuarios Avanzados",
    "Browser Reliance": "Dependencia del Navegador",
    "Reduced Context Switching": "Reducción del Cambio de Contexto",
    "AI That Sees the Whole Workspace": "IA que Ve Todo el Espacio de Trabajo",
    "Thoughtful Noise Control": "Control de Ruido Pensado",
    "Performance-Oriented Engineering": "Ingeniería Orientada al Rendimiento",
    // Cons
    "Initial Setup Complexity": "Complejidad en la Configuración Inicial",
    "Training Requirement": "Requisito de Formación",
    "Dependency on Third-Party Platforms": "Dependencia de Plataformas de Terceros",
    "Pricing best suited to serious teams": "Precios más adecuados para equipos serios",
    "Narrow scope by design": "Alcance estrecho por diseño",
    "Initial setup and learning": "Configuración inicial y aprendizaje",
    "Internet Dependency": "Dependencia de Internet",
    "Subscription Model": "Modelo de Suscripción",
    "Complexity for beginners": "Complejidad para principiantes",
    "Limited Free Tier": "Plan Gratuito Limitado",
    "Requires Internet": "Requiere Internet",
    "Can Be Expensive": "Puede Ser Costoso",
    "Steep Learning Curve": "Curva de Aprendizaje Pronunciada",
    "Limited Customization": "Personalización Limitada",
    "Privacy Concerns": "Preocupaciones de Privacidad",
    "Data Privacy": "Privacidad de Datos",
    "Not Fully Accurate": "No Siempre Es Preciso",
    "Occasional Errors": "Errores Ocasionales",
    "May Generate": "Puede Generar",
    "Not Suitable for": "No Es Adecuado para",
    "Limited to": "Limitado a",
    "Quality Varies": "La Calidad Varía",
    "Dependence on": "Dependencia de",
    "Subject to": "Sujeto a",
    "Limited Availability": "Disponibilidad Limitada",
    "Premium Feature": "Función Premium",
    "Higher Cost": "Mayor Costo",
    "Complex Setup": "Configuración Compleja",
    "Technical Knowledge Required": "Conocimiento Técnico Requerido",
    "Limited Support": "Soporte Limitado",
    "Storage Limits": "Límites de Almacenamiento",
    "Rate Limits": "Límites de Tarifa",
    "Monthly Subscription": "Suscripción Mensual",
    "Annual Commitment": "Compromiso Anual",
    "Limited public detail on extras": "Detalle público limitado sobre extras",
    "No clear integrations advertised": "Sin integraciones claras publicitadas",
    "Human coaching gap": "Brecha de coaching humano",
    "Credit-based usage": "Uso basado en créditos",
    "Limited collaboration tooling": "Herramientas de colaboración limitadas",
    "Billing Complaints": "Quejas de Facturación",
    "Feature Overload": "Sobrecarga de Características",
    "Limited Asset Classes": "Clases de Activos Limitadas",
    "Potential for Misuse": "Potencial de Mal Uso",
    "Evolving feature set": "Conjunto de características en evolución",
    "Free plan limits": "Límites del plan gratuito",
    "Niche focus": "Enfoque de nicho",
    "Initial Learning Curve": "Curva de Aprendizaje Inicial",
    "Limited Manual Control": "Control Manual Limitado",
    "Platform Dependency": "Dependencia de Plataforma",
    "Initial Setup Required": "Configuración Inicial Requerida",
    "Limited Integration": "Integración Limitada",
    "Subscription Cost": "Costo de Suscripción",
    "Price Point": "Punto de Precio",
    "Limited Complexity": "Complejidad Limitada",
    "Internet Dependency": "Dependencia de Internet",
    "Young product risk": "Riesgo de producto joven",
    "Autonomy trade-offs": "Compensaciones de autonomía",
    "Credit-based costs": "Costos basados en créditos",
    "Feature depth": "Profundidad de características",
    "Wallet centric approach": "Enfoque centrado en billetera",
    "Initial Setup Complexity": "Complejidad en la Configuración Inicial",
    "Learning Curve": "Curva de Aprendizaje",
    "Platform Limitation": "Limitación de Plataforma",
    "Image Quality": "Calidad de Imagen",
    "Artificiality": "Artificialidad",
    "Emotional Dependency": "Dependencia Emocional",
    "Limited Real-World Impact": "Impacto Real Limitado",
    "Specialized Use": "Uso Especializado",
    "Dependency on Internet": "Dependencia de Internet",
    "Initial Learning Curve": "Curva de Aprendizaje Inicial",
    "Limited Third-Party Integration": "Integración Limitada de Terceros",
    "Subscription Cost": "Costo de Suscripción",
    "Early-Stage Product": "Producto en Etapa Inicial",
    "Integrations Still Emerging": "Integraciones Aún Emergentes",
    "Enterprise Readiness In Progress": "Disponibilidad Empresarial en Progreso",
    "Some features are still rolling out": "Algunas características aún se están lanzando",
    "Limited direct integrations": "Integraciones directas limitadas",
    "Most relevant for venture-backed startups": "Más relevante para startups con respaldo de capital",
    "Platform Limitation": "Limitación de Plataforma",
    "Image Quality": "Calidad de Imagen",
};

// Sort by length descending for greedy matching
const sortedPhrases = Object.entries(PHRASES).sort((a,b) => b[0].length - a[0].length);

function translate(text) {
    if (!text || typeof text !== 'string') return text;
    let result = text;
    for (const [en, es] of sortedPhrases) {
        const escaped = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'gi');
        result = result.replace(regex, es);
    }
    return result;
}

async function main() {
    console.log('Fetching all tools...');
    const { data } = await supabase.from("tools").select("id,name,pros,cons,best_for,pros_es,cons_es,best_for_es");

    let exactCopyPros = 0;
    let exactCopyCons = 0;
    let partialTranslation = 0;
    const toFix = [];

    for (const t of data || []) {
        if (!t.pros || !t.pros_es) continue;
        
        const isExactCopy = JSON.stringify(t.pros) === JSON.stringify(t.pros_es);
        
        if (isExactCopy) {
            exactCopyPros++;
            toFix.push({ id: t.id, name: t.name, type: 'exact_copy_pros', pros: t.pros });
        } else {
            // Check for partial translation (has both EN words and Spanish chars)
            const prosEsStr = JSON.stringify(t.pros_es);
            const hasEN = /\b(of|the|and|to|in|for|is|that|by|on|with|are|can|be|from|new|the|a|may|might|need|require|drama|cuts|create|require|allows|helps|enables|provides|offers|gives|makes)\b/i.test(prosEsStr);
            const hasES = /[áéíóúñü]/i.test(prosEsStr);
            if (hasEN && hasES) {
                partialTranslation++;
                toFix.push({ id: t.id, name: t.name, type: 'partial', pros: t.pros, pros_es: t.pros_es });
            }
        }
        
        if (t.cons && t.cons_es && JSON.stringify(t.cons) === JSON.stringify(t.cons_es)) {
            exactCopyCons++;
            toFix.push({ id: t.id, name: t.name, type: 'exact_copy_cons', cons: t.cons });
        }
    }

    console.log(`Exact copy pros_es: ${exactCopyPros}`);
    console.log(`Exact copy cons_es: ${exactCopyCons}`);
    console.log(`Partial translation (mixed): ${partialTranslation}`);
    console.log(`Total to fix: ${toFix.length}`);

    // Process in batches
    let fixedPros = 0, fixedCons = 0;
    for (const item of toFix) {
        const updates = {};
        
        if (item.type === 'exact_copy_pros' || item.type === 'partial') {
            const newProsEs = (item.pros || []).map(p => translate(p));
            updates.pros_es = newProsEs;
            fixedPros++;
        }
        
        if (item.type === 'exact_copy_cons') {
            const newConsEs = (item.cons || []).map(c => translate(c));
            updates.cons_es = newConsEs;
            fixedCons++;
        }
        
        if (Object.keys(updates).length > 0) {
            await supabase.from("tools").update(updates).eq('id', item.id);
        }
    }

    console.log(`\nFixed: ${fixedPros} pros_es, ${fixedCons} cons_es`);
    
    // Sample results
    const { data: sample } = await supabase.from("tools").select("name,pros,pros_es").limit(5);
    console.log("\nSample after fix:");
    for (const t of sample) {
        console.log(`\n${t.name}:`);
        console.log(`  EN: ${t.pros?.[0]?.substring(0, 60)}`);
        console.log(`  ES: ${t.pros_es?.[0]?.substring(0, 60)}`);
    }
}

main().catch(e => { console.error(e); process.exit(1); });