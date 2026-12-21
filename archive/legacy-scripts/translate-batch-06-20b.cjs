const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const translations = {
  "EverMemOS": {
    pros_es: [
      "Consistencia real a largo plazo: Ayuda a los agentes a mantener identidad y contexto a través de días o meses, en lugar de olvidar lo que el usuario dijo hace diez mensajes.",
      "Código abierto y listo para empresas: La licencia Apache 2.0 y un código base transparente en GitHub se adaptan a equipos conscientes de seguridad que quieren despliegues on-prem o VPC.",
      "Credenciales serias en benchmarks: Resultados fuertes en LoCoMo y LongMemEval-S dan a los compradores técnicos evidencia de que el sistema de memoria funciona bajo presión, no solo en demos.",
      "Modos de recuperación ricos: Desde recuperación ultrarrápida solo BM25 hasta recuperación basada en LLM de múltiples rondas, los equipos pueden ajustar latencia, costo y calidad para cada caso de uso.",
      "Buena experiencia para comenzar: Scripts de inicio rápido, datos de muestra y demos de chat interactivos hacen práctico ver todo el ciclo de memoria funcionando en menos de una hora."
    ],
    cons_es: [
      "Huella de infraestructura no trivial: Requiere Docker más MongoDB, Elasticsearch, Milvus y Redis, lo que puede parecer pesado para equipos pequeños o proyectos hobby.",
      "Ecosistema temprano: Aunque madura rápidamente, aún tiene menos integraciones listas para usar que almacenes de búsqueda o vectores establecidos.",
      "Dependencia externa de LLM para modos avanzados: La recuperación agentic depende de APIs de LLM de terceros, por lo que los costos y la latencia dependen del proveedor de modelos que elija el equipo."
    ]
  },
  "Marketing Strategy Generator": {
    pros_es: [
      "Ahorro de tiempo: Reduce enormemente el tiempo requerido para desarrollar una estrategia de marketing.",
      "Costo-efectivo: Potencialmente reduce el costo de contratar consultores o estrategas de marketing.",
      "Estrategias personalizadas: Produce planes de marketing que se personalizan para los desafíos y objetivos únicos de cada negocio.",
      "Fácil de usar: Accesible para personas con diferentes niveles de experiencia en marketing."
    ],
    cons_es: [
      "Recomendaciones genéricas: Puede ofrecer sugerencias que carecen de la comprensión matizada que un experto humano podría proporcionar.",
      "Dependencia de la calidad de entrada: La efectividad de la estrategia generada depende fuertemente de la calidad de la información proporcionada por el usuario.",
      "Adaptación requerida: Los negocios pueden necesitar refinar las estrategias generadas por IA para alinearlas completamente con sus contextos específicos."
    ]
  },
  "Pth.AI": {
    pros_es: [
      "Diseño orientado a objetivos: Facilita el establecimiento y seguimiento de objetivos, alineando las capacidades de IA con tus metas de negocio.",
      "Planes de acción personalizados: Ofrece recomendaciones personalizadas que se adaptan a tus preferencias y progreso.",
      "Logro colaborativo de objetivos: Involucra a los usuarios con preguntas interactivas para refinar estrategias y recomendaciones.",
      "Confianza en la toma de decisiones: Proporciona información y orientación para tomar decisiones informadas y actuar de manera decisiva hacia los objetivos."
    ],
    cons_es: [
      "Curva de adopción: Los nuevos usuarios pueden necesitar tiempo para apreciar completamente y utilizar el enfoque de preguntas y creación de pasos de la IA.",
      "Enfoque específico en casos de uso: Puede no atender a todas las industrias o profesiones por igual, con un enfoque en tareas orientadas a negocios.",
      "Dependencia de la entrada del usuario: La efectividad de las recomendaciones depende de la calidad y el detalle de las respuestas del usuario."
    ]
  }
};

async function main() {
  const { data } = await supabase
    .from('tools')
    .select('id,name,pros_es,cons_es')
    .in('name', Object.keys(translations));

  let updated = 0, errors = 0;
  for (const t of data || []) {
    const trans = translations[t.name];
    if (!trans) { console.log('Sin traducción para:', t.name); continue; }
    const { error } = await supabase
      .from('tools')
      .update({ pros_es: trans.pros_es, cons_es: trans.cons_es })
      .eq('id', t.id);
    if (error) { console.log('Error:', t.name, error.message); errors++; }
    else {
      console.log('✓', t.name);
      updated++;
    }
  }
  console.log('\nActualizadas:', updated, '| Errores:', errors);
}

main().catch(e => { console.error(e); process.exit(1); });