#!/usr/bin/env python3
"""Alta de la ficha Kelbado LMS (bilingüe, todos los campos, logo incluido)."""
import json
import os
import re
import urllib.request
import urllib.error

REPO = "/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend"
SUP = "https://ztyiroctxktfmtpsxwsh.supabase.co"

src = open(os.path.join(REPO, ".env.local")).read()
KEY = re.search(r'SUPABASE_SERVICE_ROLE_KEY=["\']?([^"\'\n]+)', src).group(1).strip().strip('"').strip("'")

# deeplink Tradedoubler (formato p=<pid>&a=<aid>&epi=<epi>&url=<urlencoded>)
AFFILIATE_URL = (
    "https://clk.tradedoubler.com/click?p=408719&a=3497309&epi=agentia-kelbado"
    "&url=https%3A%2F%2Fkelbado.eu%2F"
)

TOOL = {
    # ---------- EN ----------
    "name": "Kelbado LMS",
    "slug": "kelbado",
    "tagline": "AI-powered LMS that builds courses from your own documents, inside your AI chat",
    "tagline_es": "LMS con IA que crea cursos desde tus propios documentos, dentro de tu chat de IA",
    "description": (
        "Kelbado is an AI vibe LMS where the course is written by the assistant itself. "
        "Upload a PDF, Word or PowerPoint file and Kelbado builds the full course from it: "
        "lessons, quizzes, assignments and a voiceover in 30+ languages, with every fact "
        "quoted back to the source document. The course is then assigned to a team, with "
        "deadlines, reminders and a completion report you can export to CSV."
    ),
    "description_es": (
        "Kelbado es un LMS de \"vibe coding\" donde el curso lo escribe el propio asistente. "
        "Sube un PDF, Word o PowerPoint y Kelbado construye el curso completo a partir de él: "
        "lecciones, tests, tareas y una locución en más de 30 idiomas, con cada dato respaldado "
        "con una cita del documento original. Después se asigna a un equipo, con plazos, "
        "recordatorios y un informe de finalización exportable a CSV."
    ),
    "long_description": (
        "Traditional LMS platforms treat course creation as a project: build in a builder, "
        "record and edit the voiceover, package it as SCORM, upload it, verify it, assign "
        "groups by hand through the admin panel and then compile the completion report in a "
        "spreadsheet. Kelbado collapses that into a single chat message. You attach your "
        "handbook, safety instructions or AI usage policy, and the assistant assembles a "
        "program, writes the lessons and quizzes with every fact quoted from your document, "
        "and you can edit any block right in the conversation. From there the course is "
        "assigned to a team with a deadline, and you see who completed it in real time, "
        "with certificates on completion.\n\n"
        "Kelbado also runs inside the assistants people already use. Connect it to Claude, "
        "ChatGPT, Le Chat, Grok or Cursor and ask for things like \"assign the course to new "
        "hires\" or \"extend the deadline to Friday\" without leaving the conversation; "
        "anything that spends credits or reaches people waits for a human to confirm it. "
        "Existing corporate LMSs are supported through SCORM 1.2 / 2004, cmi5 and xAPI "
        "export or LTI 1.3 connections, covering Moodle, Canvas, Blackboard, TalentLMS and "
        "Docebo.\n\n"
        "On the compliance side, Kelbado is built for European organisations: servers in the "
        "EU (OVHcloud, France), text, translation and voice processed in the EU, a DPA "
        "available from the moment you create your organisation, public sub-processors with "
        "30 days' notice before any change, no training on customer content, and AI-generated "
        "content labelling for AI Act compliance."
    ),
    "long_description_es": (
        "Las plataformas LMS tradicionales tratan la creación de cursos como un proyecto: "
        "construir en un editor, grabar y editar la locución, empaquetar en SCORM, subirlo, "
        "verificarlo, asignar grupos a mano desde el panel y luego compilar el informe de "
        "finalización en una hoja de cálculo. Kelbado lo reduce a un único mensaje de chat. "
        "Adjuntas tu manual, las instrucciones de seguridad o tu política de uso de IA, y el "
        "asistente monta un programa, redacta las lecciones y los tests con cada dato citado "
        "de tu documento; cualquier bloque se puede editar dentro de la conversación. Después "
        "el curso se asigna a un equipo con un plazo y ves quién lo ha completado en tiempo "
        "real, con certificados al finishing.\n\n"
        "Kelbado también funciona dentro de los asistentes que ya usas. Conéctalo a Claude, "
        "ChatGPT, Le Chat, Grok o Cursor y pide cosas como \"asigna el curso a las nuevas "
        "incorporaciones\" o \"extiende el plazo al viernes\" sin salir de la conversación; "
        "todo lo que gaste créditos o llegue a personas espera la confirmación de una persona. "
        "Los LMS corporativos existentes se conectan mediante exportación SCORM 1.2 / 2004, "
        "cmi5 y xAPI, o conexiones LTI 1.3, compatibles con Moodle, Canvas, Blackboard, "
        "TalentLMS y Docebo.\n\n"
        "En cumplimiento, Kelbado está pensado para organizaciones europeas: servidores en la "
        "UE (OVHcloud, Francia), texto, traducción y voz procesados en la UE, DPA disponible "
        "desde el momento en que creas tu organización, subencargados publicados con 30 días "
        "de aviso previo ante cualquier cambio, sin entrenar modelos con el contenido de los "
        "clientes, y etiquetado de contenido generado por IA conforme al AI Act."
    ),
    "category": "productivity",
    "subcategory": None,
    "pricing_type": "freemium",
    "price_monthly": 29.0,
    "price_yearly": None,
    "price_details": (
        "Free: 0 € forever, 3.000 VC credits (valid 30 days), 1 author seat, up to 10 learners, "
        "1 GB storage. Pro: 29 €/month per author, 10.000 VC/mo, up to 1.000 learners, 10 GB, "
        "SCORM import/export, AI tutor. Business: 89 €/month per team, 30.000 VC/mo, 3 seats, "
        "up to 3.000 learners, API, webhooks, white-label, xAPI export. Max: 269 €/month per team, "
        "9 seats, up to 9.000 learners, SSO/SAML, SCIM, IP allowlist, subdomain. Enterprise: on "
        "request. Prices exclude VAT."
    ),
    "logo_url": "/logos/kelbado.png",
    "website_url": "https://kelbado.eu/",
    "affiliate_url": AFFILIATE_URL,
    "docs_url": None,
    "api_available": True,
    "api_docs_url": None,
    "embedding_model": "local/BAAI/bge-m3",
    "context_window": None,
    "features": [
        "Course built from your own PDF, Word or PowerPoint, with every fact quoted from the source",
        "Auto-generated lessons, quizzes and assignments, with tone and difficulty tuned to the audience",
        "Realistic voiceover in 30+ languages and accents, with per-fragment re-recording",
        "AI tutor for learners: questions answered from your material with the source cited",
        "Assign courses to teams with deadlines, reminders and a completion report exportable to CSV",
        "Automatic certificates on completion",
        "Runs from your own AI assistant: Claude, ChatGPT, Le Chat, Grok or Cursor",
        "SCORM 1.2 / 2004, cmi5 and xAPI export, plus LTI 1.3 connections to existing corporate LMSs",
        "REST API with OpenAPI description and signed webhooks for enrolment, completion and publication",
        "Integrations with Slack, Microsoft Teams, Google Drive, Dropbox, OneDrive, YouTube, Zapier and Make",
        "White-label branding with your own logo, colours and domain (Business and above)",
        "EU hosting with DPA, published sub-processors and AI-generated content labelling for AI Act compliance",
    ],
    "features_es": [
        "Curso creado desde tu propio PDF, Word o PowerPoint, con cada dato citado de la fuente",
        "Lecciones, tests y tareas generados automáticamente, con tono y dificultad adaptados a la audiencia",
        "Locución realista en más de 30 idiomas y acentos, con regrabación por fragmento",
        "Tutor IA para el alumno: responde preguntas desde tu material citando la fuente",
        "Asignación de cursos a equipos con plazos, recordatorios e informe de finalización exportable a CSV",
        "Certificados automáticos al completar el curso",
        "Funciona desde tu propio asistente de IA: Claude, ChatGPT, Le Chat, Grok o Cursor",
        "Exportación SCORM 1.2 / 2004, cmi5 y xAPI, más conexiones LTI 1.3 a LMS corporativos existentes",
        "API REST con descripción OpenAPI y webhooks firmados de alta, finalización y publicación",
        "Integraciones con Slack, Microsoft Teams, Google Drive, Dropbox, OneDrive, YouTube, Zapier y Make",
        "Marca blanca con tu logo, colores y dominio (Business y superiores)",
        "Alojamiento en la UE con DPA, subencargados publicados y etiquetado de contenido IA conforme al AI Act",
    ],
    "use_cases": [
        "Turning an employee handbook or safety instructions into mandatory training with a final test",
        "Building onboarding courses for new hires in minutes instead of weeks",
        "Documenting AI literacy programmes to comply with AI Act Article 4",
        "Translating one course into each team's language automatically",
        "Replacing SCORM packaging and manual group assignment in an existing corporate LMS",
        "Providing a Q&A assistant for learners during the training itself",
    ],
    "use_cases_es": [
        "Convertir un manual de empleado o instrucciones de seguridad en formación obligatoria con test final",
        "Crear cursos de onboarding para nuevas incorporaciones en minutos en vez de semanas",
        "Documentar programas de alfabetización en IA para cumplir el artículo 4 del AI Act",
        "Traducir automáticamente un mismo curso al idioma de cada equipo",
        "Sustituir el empaquetado SCORM y la asignación manual de grupos en un LMS corporativo existente",
        "Ofrecer un asistente de preguntas y respuestas para el alumno durante la formación",
    ],
    "pros": [
        "Course creation, voiceover, assignment and reporting happen in one chat, cutting a multi-week workflow to minutes",
        "Every generated fact is quoted from your own document, which makes the content auditable and safe for compliance",
        "EU-hosted with a DPA available from day one and no training on customer content",
        "Connects to the assistants people already use instead of forcing a migration",
        "Works alongside an existing corporate LMS via SCORM, xAPI or LTI rather than replacing it",
    ],
    "pros_es": [
        "Creación del curso, locución, asignación e informe ocurren en un único chat, reduciendo semanas de trabajo a minutos",
        "Cada dato generado se cita de tu propio documento, lo que hace el contenido auditable y seguro para cumplimiento",
        "Alojado en la UE con DPA disponible desde el primer día y sin entrenar modelos con tu contenido",
        "Se conecta con los asistentes que ya usas en vez de obligar a una migración",
        "Convive con tu LMS corporativo mediante SCORM, xAPI o LTI en lugar de sustituirlo",
    ],
    "cons": [
        "No code editor: the assistant writes the course, so heavily customised course design is limited",
        "Credit-based consumption (VC) means large learner bases need careful plan sizing",
        "Voiceover and text generation run on Mistral AI, with Azure in Ireland for some voice languages",
        "Several integrations (two-way calendar sync, Personio, SAP SuccessFactors, Notion, Confluence) are only available on request",
        "SCORM export, xAPI export and the API are not included in the Free plan",
    ],
    "cons_es": [
        "Sin editor de código: el asistente escribe el curso, lo que limita el diseño muy personalizado",
        "El consumo por créditos (VC) obliga a dimensionar bien el plan si hay muchos alumnos",
        "La locución y el texto se generan con Mistral AI, y Azure en Irlanda para algunas voces",
        "Varias integraciones (calendario bidireccional, Personio, SAP SuccessFactors, Notion, Confluence) solo están disponibles bajo petición",
        "La exportación SCORM, la exportación xAPI y la API no están incluidas en el plan Free",
    ],
    "best_for": (
        "European HR and L&D teams that need mandatory or onboarding training built from their own "
        "documents quickly, with EU data residency and audit-ready evidence."
    ),
    "best_for_es": (
        "Equipos europeos de RRHH y Learning & Development que necesitan formación obligatoria o de "
        "onboarding creada rápido desde sus propios documentos, con residencia de datos en la UE y "
        "evidencias listo para auditoría."
    ),
    "target_audience": (
        "HR, L&D and compliance teams in European companies, typically 50 to 5.000 employees, "
        "who build internal training and need GDPR and AI Act compliance."
    ),
    "target_audience_es": (
        "Equipos de RRHH, Learning & Development y cumplimiento en empresas europeas, "
        "normalmente de 50 a 5.000 empleados, que crean formación interna y necesitan "
        "cumplimiento de RGPD y AI Act."
    ),
    "supported_languages": ["es", "en"],
    "integration_with": [
        "Claude", "ChatGPT", "Le Chat", "Grok", "Cursor",
        "Slack", "Microsoft Teams",
        "Google Drive", "Dropbox", "Microsoft OneDrive", "YouTube",
        "Zapier", "Make",
        "Google Calendar", "Microsoft Outlook", "Apple Calendar",
        "Moodle", "Canvas", "Blackboard", "TalentLMS", "Docebo",
        "REST API", "Webhooks",
    ],
    "avg_rating": 0.0,
    "review_count": 0,
    "is_featured": False,
    "is_premium": False,
    "screenshot_url": None,
    "rating": None,
    "support_spanish": True,
    "is_popular": False,
    "categories": [],
    "pricing_tiers": [],
    "source_url": "https://kelbado.eu/",
    "verified": True,
    "updated_date": None,
    "votes_count": 0,
    "review_scores": {},
    "social_links": {},
    "video_url": None,
    "unique_value": None,
    "has_embed": False,
    "alternatives": [],
    "description_agentia": None,
    "features_agentia": [],
    "pros_agentia": [],
    "cons_agentia": [],
    "best_for_agentia": None,
    "transformed": False,
    "original_source": None,
    "embedding_4096": None,
    "upvotes": 0,
}


def rest(path, method="GET", body=None, extra=None):
    url = f"{SUP}/rest/v1/{path}"
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("apikey", KEY)
    req.add_header("Authorization", f"Bearer {KEY}")
    req.add_header("Content-Type", "application/json")
    req.add_header("Prefer", "return=representation")
    for h, v in (extra or {}).items():
        req.add_header(h, v)
    with urllib.request.urlopen(req, timeout=90) as r:
        raw = r.read().decode()
        return json.loads(raw) if raw else None


def build_document():
    """Texto de búsqueda: [ES] ... [EN] ... (formato que usa generate_local.py)."""
    def clean(s):
        return " ".join((s or "").split())
    es = " ".join([
        clean(TOOL["tagline_es"]),
        clean(TOOL["description_es"]),
        clean(TOOL["long_description_es"]),
        clean(TOOL["best_for_es"]),
        clean(TOOL["target_audience_es"]),
        " ".join(TOOL["features_es"]),
        " ".join(TOOL["use_cases_es"]),
        " ".join(TOOL["pros_es"]),
        " ".join(TOOL["cons_es"]),
    ])
    en = " ".join([
        clean(TOOL["tagline"]),
        clean(TOOL["description"]),
        clean(TOOL["long_description"]),
        clean(TOOL["best_for"]),
        clean(TOOL["target_audience"]),
        " ".join(TOOL["features"]),
        " ".join(TOOL["use_cases"]),
        " ".join(TOOL["pros"]),
        " ".join(TOOL["cons"]),
    ])
    return f"[ES] {es} [EN] {en}"


def main():
    payload = dict(TOOL)
    for k in ("id", "created_at", "updated_at", "embedding"):
        payload.pop(k, None)

    # 1) comprobar si ya existe
    dup = rest("tools?select=id&slug=eq.kelbado")
    if dup:
        tool_id = dup[0]["id"]
        print(f"ya existe ({tool_id}) -> actualizando")
        rest(f"tools?id=eq.{tool_id}", method="PATCH", body=payload,
             extra={"Prefer": "return=minimal"})
    else:
        print("no existe -> insertando")
        rows = rest("tools", method="POST", body=payload)
        tool_id = rows[0]["id"]
        print("insertada:", tool_id)

    # 2) generar embedding con el embed server local
    doc = build_document()
    print(f"documento de búsqueda: {len(doc)} chars")
    tok = open(os.path.expanduser(
        "~/.local/share/agentia-embeddings/token.txt")).read().strip()
    payload_bytes = json.dumps({"input": doc}).encode()
    req = urllib.request.Request(
        "https://mac-mini-de-synaptia.tail36a866.ts.net/api/v1/embeddings",
        data=payload_bytes)
    req.add_header("Authorization", f"Bearer {tok}")
    req.add_header("Content-Type", "application/json")
    req.add_header("Content-Length", str(len(payload_bytes)))
    with urllib.request.urlopen(req, timeout=90) as r:
        emb = json.loads(r.read().decode())["data"][0]["embedding"]
    print(f"embedding: {len(emb)} dims")

    rest(f"tools?id=eq.{tool_id}", method="PATCH",
         body={"embedding": emb}, extra={"Prefer": "return=minimal"})
    print("embedding guardado")

    # 3) verificar
    chk = rest(f"tools?select=id,name,slug,embedding,affiliate_url,logo_url,"
               f"features_es,use_cases_es,tagline_es&slug=eq.kelbado")
    v = chk[0]
    print("--- verificacion ---")
    print("id:", v["id"])
    print("nombre:", v["name"])
    print("slug:", v["slug"])
    print("embedding dims:", len(v["embedding"]))
    print("logo_url:", v["logo_url"])
    print("affiliate_url:", v["affiliate_url"])
    print("features_es:", len(v["features_es"] or []), "use_cases_es:", len(v["use_cases_es"] or []))
    print("tagline_es:", (v["tagline_es"] or "")[:70])


if __name__ == "__main__":
    main()
