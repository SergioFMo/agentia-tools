#!/usr/bin/env node
/**
 * Agentia Tools - Seed Script
 * Run with: node scripts/seed-tools.js
 * 
 * This script seeds the database with 100+ AI tools.
 * In production, connect to Supabase. For demo, creates JSON data.
 */

const tools = [
  // AGENTS / ASISTENTES
  { name: 'ChatGPT', slug: 'chatgpt', tagline: 'El asistente de IA más popular del mundo', category: 'agents', pricing_type: 'freemium', price_monthly: 20, website_url: 'https://chat.openai.com', api_available: true, avg_rating: 4.8, review_count: 15420, is_featured: true },
  { name: 'Claude', slug: 'claude', tagline: 'IA avanzada con enfoque en seguridad y utilidad', category: 'agents', pricing_type: 'freemium', price_monthly: 25, website_url: 'https://claude.ai', api_available: true, avg_rating: 4.9, review_count: 11234, is_featured: true },
  { name: 'Gemini', slug: 'gemini', tagline: 'El modelo de Google con capacidades multimodales', category: 'agents', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://gemini.google.com', api_available: true, avg_rating: 4.7, review_count: 8900, is_featured: true },
  { name: 'Perplexity', slug: 'perplexity', tagline: 'Motor de búsqueda con IA para respuestas precisas', category: 'agents', pricing_type: 'freemium', price_monthly: 20, website_url: 'https://perplexity.ai', api_available: true, avg_rating: 4.6, review_count: 6700, is_featured: false },
  { name: 'Character.AI', slug: 'character-ai', tagline: 'Crea y conversa con personajes de IA', category: 'agents', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://character.ai', api_available: false, avg_rating: 4.5, review_count: 12300, is_featured: false },
  { name: 'Pi AI', slug: 'pi-ai', tagline: 'Tu asistente personal IA con empatía', category: 'agents', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://pi.ai', api_available: false, avg_rating: 4.4, review_count: 4500, is_featured: false },
  { name: 'Inflection PI', slug: 'inflection-pi', tagline: 'IA conversacional diseñada para ayudarte', category: 'agents', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://inflection.ai', api_available: true, avg_rating: 4.6, review_count: 5200, is_featured: false },
  { name: 'Cohere Coral', slug: 'cohere-coral', tagline: 'Asistente empresarial con tecnología Cohere', category: 'agents', pricing_type: 'paid', price_monthly: 89, website_url: 'https://cohere.com/coral', api_available: true, avg_rating: 4.3, review_count: 2100, is_featured: false },
  { name: 'Jasper Chat', slug: 'jasper-chat', tagline: 'Chatbot IA para equipos de marketing', category: 'agents', pricing_type: 'paid', price_monthly: 49, website_url: 'https://jasper.ai', api_available: true, avg_rating: 4.5, review_count: 6789, is_featured: false },
  { name: 'Copy.ai', slug: 'copy-ai', tagline: 'Asistente de copywriting con IA', category: 'agents', pricing_type: 'freemium', price_monthly: 49, website_url: 'https://copy.ai', api_available: true, avg_rating: 4.4, review_count: 5400, is_featured: false },

  // MARKETING
  { name: 'HubSpot', slug: 'hubspot', tagline: 'CRM completo con herramientas de IA', category: 'marketing', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://hubspot.com', api_available: true, avg_rating: 4.6, review_count: 15600, is_featured: true },
  { name: 'Mailchimp', slug: 'mailchimp', tagline: 'Email marketing con IA para pequeñas empresas', category: 'marketing', pricing_type: 'freemium', price_monthly: 13, website_url: 'https://mailchimp.com', api_available: true, avg_rating: 4.5, review_count: 18900, is_featured: true },
  { name: 'Buffer', slug: 'buffer', tagline: 'Gestión de redes sociales con IA', category: 'marketing', pricing_type: 'freemium', price_monthly: 6, website_url: 'https://buffer.com', api_available: true, avg_rating: 4.3, review_count: 9800, is_featured: false },
  { name: 'Hootsuite', slug: 'hootsuite', tagline: 'Plataforma de gestión social media', category: 'marketing', pricing_type: 'paid', price_monthly: 99, website_url: 'https://hootsuite.com', api_available: true, avg_rating: 4.2, review_count: 8700, is_featured: false },
  { name: 'SEMrush', slug: 'semrush', tagline: 'SEO y marketing digital con IA', category: 'marketing', pricing_type: 'paid', price_monthly: 120, website_url: 'https://semrush.com', api_available: true, avg_rating: 4.7, review_count: 11200, is_featured: true },
  { name: 'Ahrefs', slug: 'ahrefs', tagline: 'Análisis de backlinks y SEO', category: 'marketing', pricing_type: 'paid', price_monthly: 99, website_url: 'https://ahrefs.com', api_available: true, avg_rating: 4.8, review_count: 9800, is_featured: false },
  { name: 'Surfer SEO', slug: 'surfer-seo', tagline: 'Optimización de contenido con IA', category: 'marketing', pricing_type: 'paid', price_monthly: 59, website_url: 'https://surferseo.com', api_available: true, avg_rating: 4.6, review_count: 4300, is_featured: false },
  { name: 'Jasper', slug: 'jasper', tagline: 'Creación de contenido marketing a escala', category: 'marketing', pricing_type: 'paid', price_monthly: 49, website_url: 'https://jasper.ai', api_available: true, avg_rating: 4.6, review_count: 6789, is_featured: true },
  { name: 'Writesonic', slug: 'writesonic', tagline: 'Escritor IA para marketing y SEO', category: 'marketing', pricing_type: 'freemium', price_monthly: 19, website_url: 'https://writesonic.com', api_available: true, avg_rating: 4.4, review_count: 5600, is_featured: false },
  { name: 'Anyword', slug: 'anyword', tagline: 'Copywriting predictivo con IA', category: 'marketing', pricing_type: 'paid', price_monthly: 39, website_url: 'https://anyword.com', api_available: true, avg_rating: 4.5, review_count: 3200, is_featured: false },
  { name: 'Phrasee', slug: 'phrasee', tagline: 'Optimización de copy con IA para email', category: 'marketing', pricing_type: 'paid', price_monthly: 499, website_url: 'https://phrasee.co', api_available: true, avg_rating: 4.2, review_count: 890, is_featured: false },
  { name: 'Personalize', slug: 'personalize', tagline: 'Personalización de contenidos con IA', category: 'marketing', pricing_type: 'paid', price_monthly: 300, website_url: 'https://personalize.ai', api_available: true, avg_rating: 4.3, review_count: 560, is_featured: false },

  // SUPPORT / ATENCIÓN AL CLIENTE
  { name: 'Intercom', slug: 'intercom', tagline: 'Plataforma de atención al cliente con IA', category: 'support', pricing_type: 'paid', price_monthly: 74, website_url: 'https://intercom.com', api_available: true, avg_rating: 4.6, review_count: 5600, is_featured: true },
  { name: 'Zendesk', slug: 'zendesk', tagline: 'Software de soporte al cliente con IA', category: 'support', pricing_type: 'paid', price_monthly: 55, website_url: 'https://zendesk.com', api_available: true, avg_rating: 4.5, review_count: 13400, is_featured: true },
  { name: 'Freshdesk', slug: 'freshdesk', tagline: 'Helpdesk con capacidades de IA', category: 'support', pricing_type: 'freemium', price_monthly: 15, website_url: 'https://freshdesk.com', api_available: true, avg_rating: 4.4, review_count: 7800, is_featured: false },
  { name: 'Drift', slug: 'drift', tagline: 'Chatbots y qualify con IA', category: 'support', pricing_type: 'paid', price_monthly: 200, website_url: 'https://drift.com', api_available: true, avg_rating: 4.3, review_count: 3400, is_featured: false },
  { name: 'Crisp', slug: 'crisp', tagline: 'Chat en vivo para webs con IA', category: 'support', pricing_type: 'freemium', price_monthly: 25, website_url: 'https://crisp.chat', api_available: true, avg_rating: 4.5, review_count: 6700, is_featured: false },
  { name: 'Ada', slug: 'ada', tagline: 'Chatbot automatizado para soporte', category: 'support', pricing_type: 'paid', price_monthly: 150, website_url: 'https://ada.cx', api_available: true, avg_rating: 4.4, review_count: 2100, is_featured: false },
  { name: 'Forethought', slug: 'forethought', tagline: 'IA para automatizar soporte', category: 'support', pricing_type: 'paid', price_monthly: 300, website_url: 'https://forethought.ai', api_available: true, avg_rating: 4.2, review_count: 780, is_featured: false },

  // PRODUCTIVIDAD
  { name: 'Notion', slug: 'notion', tagline: 'Espacio de trabajo todo-en-uno con IA', category: 'productivity', pricing_type: 'freemium', price_monthly: 8, website_url: 'https://notion.so', api_available: true, avg_rating: 4.8, review_count: 24500, is_featured: true },
  { name: 'Obsidian', slug: 'obsidian', tagline: 'Gestor de notas con vínculos y IA', category: 'productivity', pricing_type: 'free', price_monthly: 0, website_url: 'https://obsidian.md', api_available: false, avg_rating: 4.7, review_count: 8900, is_featured: false },
  { name: 'Todoist', slug: 'todoist', tagline: 'Gestión de tareas con IA', category: 'productivity', pricing_type: 'freemium', price_monthly: 4, website_url: 'https://todoist.com', api_available: true, avg_rating: 4.6, review_count: 12300, is_featured: false },
  { name: 'Linear', slug: 'linear', tagline: 'Gestión de proyectos para equipos', category: 'productivity', pricing_type: 'freemium', price_monthly: 8, website_url: 'https://linear.app', api_available: true, avg_rating: 4.9, review_count: 5600, is_featured: false },
  { name: 'Asana', slug: 'asana', tagline: 'Gestión del trabajo con IA', category: 'productivity', pricing_type: 'freemium', price_monthly: 10, website_url: 'https://asana.com', api_available: true, avg_rating: 4.5, review_count: 16700, is_featured: false },
  { name: 'ClickUp', slug: 'clickup', tagline: 'Plataforma de productividad con IA', category: 'productivity', pricing_type: 'freemium', price_monthly: 7, website_url: 'https://clickup.com', api_available: true, avg_rating: 4.7, review_count: 11200, is_featured: false },
  { name: 'Motion', slug: 'motion', tagline: 'Planificación inteligente con IA', category: 'productivity', pricing_type: 'paid', price_monthly: 16, website_url: 'https://usemotion.com', api_available: false, avg_rating: 4.4, review_count: 2300, is_featured: false },
  { name: 'Reclaim', slug: 'reclaim', tagline: 'Calendario inteligente con IA', category: 'productivity', pricing_type: 'paid', price_monthly: 10, website_url: 'https://reclaim.ai', api_available: false, avg_rating: 4.5, review_count: 1800, is_featured: false },
  { name: 'Otter', slug: 'otter', tagline: 'Transcripción y notas automáticas', category: 'productivity', pricing_type: 'freemium', price_monthly: 10, website_url: 'https://otter.ai', api_available: true, avg_rating: 4.6, review_count: 7800, is_featured: false },
  { name: 'Fireflies', slug: 'fireflies', tagline: 'IA para reuniones y transcripts', category: 'productivity', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://fireflies.ai', api_available: true, avg_rating: 4.5, review_count: 5400, is_featured: false },
  { name: 'Mem', slug: 'mem', tagline: 'Base de conocimiento con IA', category: 'productivity', pricing_type: 'paid', price_monthly: 10, website_url: 'https://mem.ai', api_available: true, avg_rating: 4.3, review_count: 2100, is_featured: false },
  { name: 'Khoj', slug: 'khoj', tagline: 'Segundo cerebro con IA para notas', category: 'productivity', pricing_type: 'free', price_monthly: 0, website_url: 'https://khoj.ai', api_available: true, avg_rating: 4.4, review_count: 1200, is_featured: false },

  // ANALYTICS / ANALISIS
  { name: 'Tableau', slug: 'tableau', tagline: 'Visualización de datos y analytics', category: 'analytics', pricing_type: 'paid', price_monthly: 75, website_url: 'https://tableau.com', api_available: true, avg_rating: 4.7, review_count: 18900, is_featured: true },
  { name: 'Mixpanel', slug: 'mixpanel', tagline: 'Analytics de producto con IA', category: 'analytics', pricing_type: 'free', price_monthly: 0, website_url: 'https://mixpanel.com', api_available: true, avg_rating: 4.6, review_count: 8900, is_featured: false },
  { name: 'Amplitude', slug: 'amplitude', tagline: 'Inteligencia de producto con IA', category: 'analytics', pricing_type: 'free', price_monthly: 0, website_url: 'https://amplitude.com', api_available: true, avg_rating: 4.5, review_count: 6700, is_featured: false },
  { name: 'Hotjar', slug: 'hotjar', tagline: 'Heatmaps y recordings con IA', category: 'analytics', pricing_type: 'freemium', price_monthly: 32, website_url: 'https://hotjar.com', api_available: true, avg_rating: 4.5, review_count: 12300, is_featured: false },
  { name: 'Pendo', slug: 'pendo', tagline: 'Analytics in-app con IA', category: 'analytics', pricing_type: 'paid', price_monthly: 300, website_url: 'https://pendo.io', api_available: true, avg_rating: 4.4, review_count: 3400, is_featured: false },
  { name: 'Heap', slug: 'heap', tagline: 'Analytics automático con IA', category: 'analytics', pricing_type: 'paid', price_monthly: 200, website_url: 'https://heap.io', api_available: true, avg_rating: 4.3, review_count: 4500, is_featured: false },
  { name: 'Census', slug: 'census', tagline: 'Reverse ETL y analytics', category: 'analytics', pricing_type: 'paid', price_monthly: 150, website_url: 'https://getcensus.com', api_available: true, avg_rating: 4.5, review_count: 1800, is_featured: false },
  { name: 'Rudderstack', slug: 'rudderstack', tagline: 'Warehouse analytics con IA', category: 'analytics', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://rudderstack.com', api_available: true, avg_rating: 4.4, review_count: 2300, is_featured: false },

  // CODE / DESARROLLO
  { name: 'GitHub Copilot', slug: 'github-copilot', tagline: 'Asistente de código con IA', category: 'code', pricing_type: 'paid', price_monthly: 10, website_url: 'https://github.com/features/copilot', api_available: true, avg_rating: 4.8, review_count: 23400, is_featured: true },
  { name: 'Cursor', slug: 'cursor', tagline: 'Editor de código con IA integrado', category: 'code', pricing_type: 'freemium', price_monthly: 20, website_url: 'https://cursor.sh', api_available: false, avg_rating: 4.9, review_count: 8900, is_featured: true },
  { name: 'Replit', slug: 'replit', tagline: 'IDE online con IA', category: 'code', pricing_type: 'freemium', price_monthly: 7, website_url: 'https://replit.com', api_available: true, avg_rating: 4.6, review_count: 15600, is_featured: false },
  { name: 'Codeium', slug: 'codeium', tagline: 'Autocompletado de código IA gratuito', category: 'code', pricing_type: 'free', price_monthly: 0, website_url: 'https://codeium.com', api_available: false, avg_rating: 4.7, review_count: 12300, is_featured: false },
  { name: 'Tabnine', slug: 'tabnine', tagline: 'Asistente de código con IA', category: 'code', pricing_type: 'freemium', price_monthly: 12, website_url: 'https://tabnine.com', api_available: true, avg_rating: 4.5, review_count: 6700, is_featured: false },
  { name: 'Amazon CodeWhisperer', slug: 'codewhisperer', tagline: 'Autocompletado de código AWS', category: 'code', pricing_type: 'free', price_monthly: 0, website_url: 'https://aws.amazon.com/codewhisperer', api_available: true, avg_rating: 4.4, review_count: 5400, is_featured: false },
  { name: 'Sourcegraph', slug: 'sourcegraph', tagline: 'Búsqueda de código con IA', category: 'code', pricing_type: 'freemium', price_monthly: 6, website_url: 'https://sourcegraph.com', api_available: true, avg_rating: 4.6, review_count: 4500, is_featured: false },
  { name: 'Mutable', slug: 'mutable', tagline: 'Build rápido con IA', category: 'code', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://mutable.ai', api_available: false, avg_rating: 4.3, review_count: 2100, is_featured: false },
  { name: 'Devin', slug: 'devin', tagline: 'Ingeniero de software IA', category: 'code', pricing_type: 'paid', price_monthly: 500, website_url: 'https://devin.ai', api_available: false, avg_rating: 4.2, review_count: 890, is_featured: false },

  // CONTENT / CONTENIDO
  { name: 'Jasper', slug: 'jasper-content', tagline: 'Generación de contenido con IA', category: 'content', pricing_type: 'paid', price_monthly: 49, website_url: 'https://jasper.ai', api_available: true, avg_rating: 4.6, review_count: 8900, is_featured: true },
  { name: 'Copy.ai', slug: 'copy-ai-content', tagline: 'Escritor IA para equipos', category: 'content', pricing_type: 'freemium', price_monthly: 49, website_url: 'https://copy.ai', api_available: true, avg_rating: 4.4, review_count: 6700, is_featured: false },
  { name: 'Writesonic', slug: 'writesonic-content', tagline: 'Escritor IA para contenido SEO', category: 'content', pricing_type: 'freemium', price_monthly: 19, website_url: 'https://writesonic.com', api_available: true, avg_rating: 4.5, review_count: 5400, is_featured: false },
  { name: 'Rytr', slug: 'rytr', tagline: 'Escritor IA económico', category: 'content', pricing_type: 'freemium', price_monthly: 9, website_url: 'https://rytr.me', api_available: true, avg_rating: 4.3, review_count: 4500, is_featured: false },
  { name: 'Article Forge', slug: 'article-forge', tagline: 'Generación de artículos con IA', category: 'content', pricing_type: 'paid', price_monthly: 57, website_url: 'https://articleforge.com', api_available: false, avg_rating: 4.0, review_count: 2100, is_featured: false },
  { name: 'Scalenut', slug: 'scalenut', tagline: 'Contenido SEO con IA', category: 'content', pricing_type: 'paid', price_monthly: 39, website_url: 'https://scalenut.com', api_available: true, avg_rating: 4.5, review_count: 3200, is_featured: false },
  { name: 'Neuroflash', slug: 'neuroflash', tagline: 'Escritor de contenido alemán con IA', category: 'content', pricing_type: 'freemium', price_monthly: 29, website_url: 'https://neuroflash.com', api_available: true, avg_rating: 4.4, review_count: 2800, is_featured: false },

  // DESIGN
  { name: 'Midjourney', slug: 'midjourney', tagline: 'Imágenes breathtaking desde texto', category: 'design', pricing_type: 'paid', price_monthly: 30, website_url: 'https://midjourney.com', api_available: false, avg_rating: 4.7, review_count: 8932, is_featured: true },
  { name: 'DALL-E 3', slug: 'dall-e-3', tagline: 'Generador de imágenes de OpenAI', category: 'design', pricing_type: 'paid', price_monthly: 20, website_url: 'https://openai.com/dall-e-3', api_available: true, avg_rating: 4.8, review_count: 15600, is_featured: true },
  { name: 'Stable Diffusion', slug: 'stable-diffusion', tagline: 'Modelo de generación open-source', category: 'design', pricing_type: 'free', price_monthly: 0, website_url: 'https://stability.ai', api_available: true, avg_rating: 4.5, review_count: 12000, is_featured: true },
  { name: 'Leonardo.ai', slug: 'leonardo-ai', tagline: 'Generación de assets de gaming con IA', category: 'design', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://leonardo.ai', api_available: true, avg_rating: 4.6, review_count: 6700, is_featured: false },
  { name: 'Adobe Firefly', slug: 'adobe-firefly', tagline: 'IA generativa de Adobe', category: 'design', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://adobe.com/firefly', api_available: true, avg_rating: 4.6, review_count: 9800, is_featured: false },
  { name: 'Canva AI', slug: 'canva-ai', tagline: 'Diseño con IA en Canva', category: 'design', pricing_type: 'freemium', price_monthly: 13, website_url: 'https://canva.com', api_available: true, avg_rating: 4.7, review_count: 25000, is_featured: true },
  { name: 'Remove.bg', slug: 'remove-bg', tagline: 'Quitar fondos con IA', category: 'design', pricing_type: 'freemium', price_monthly: 9, website_url: 'https://remove.bg', api_available: true, avg_rating: 4.8, review_count: 18900, is_featured: false },
  { name: 'Runway', slug: 'runway', tagline: 'Video y edición con IA', category: 'design', pricing_type: 'freemium', price_monthly: 12, website_url: 'https://runwayml.com', api_available: true, avg_rating: 4.6, review_count: 5400, is_featured: false },

  // VIDEO
  { name: 'Runway', slug: 'runway-video', tagline: 'Creación de video con IA', category: 'video', pricing_type: 'freemium', price_monthly: 12, website_url: 'https://runwayml.com', api_available: true, avg_rating: 4.6, review_count: 5400, is_featured: true },
  { name: 'Synthesia', slug: 'synthesia', tagline: 'Videos con avatares IA', category: 'video', pricing_type: 'paid', price_monthly: 30, website_url: 'https://synthesia.io', api_available: true, avg_rating: 4.7, review_count: 7800, is_featured: true },
  { name: 'HeyGen', slug: 'heygen', tagline: 'Videoavatar multi-idioma con IA', category: 'video', pricing_type: 'freemium', price_monthly: 19, website_url: 'https://heygen.com', api_available: true, avg_rating: 4.8, review_count: 5600, is_featured: false },
  { name: 'Pictory', slug: 'pictory', tagline: 'Videos desde artículos con IA', category: 'video', pricing_type: 'paid', price_monthly: 23, website_url: 'https://pictory.ai', api_available: true, avg_rating: 4.4, review_count: 3400, is_featured: false },
  { name: 'Invideo', slug: 'invideo', tagline: 'Creación de videos con plantillas IA', category: 'video', pricing_type: 'paid', price_monthly: 15, website_url: 'https://invideo.io', api_available: true, avg_rating: 4.5, review_count: 6700, is_featured: false },
  { name: 'Descript', slug: 'descript', tagline: 'Editor de video y podcast con IA', category: 'video', pricing_type: 'freemium', price_monthly: 12, website_url: 'https://descript.com', api_available: true, avg_rating: 4.7, review_count: 8900, is_featured: false },
  { name: 'Opus Clip', slug: 'opus-clip', tagline: 'Shorts de videos largos con IA', category: 'video', pricing_type: 'free', price_monthly: 0, website_url: 'https://opus.pro', api_available: false, avg_rating: 4.5, review_count: 2300, is_featured: false },

  // AUDIO
  { name: 'Eleven Labs', slug: 'eleven-labs', tagline: 'Voces IA realistas en español', category: 'audio', pricing_type: 'freemium', price_monthly: 5, website_url: 'https://elevenlabs.io', api_available: true, avg_rating: 4.9, review_count: 12300, is_featured: true },
  { name: 'Murf', slug: 'murf', tagline: 'Texto a voz con IA para videos', category: 'audio', pricing_type: 'freemium', price_monthly: 19, website_url: 'https://murf.ai', api_available: true, avg_rating: 4.6, review_count: 4500, is_featured: false },
  { name: 'Play.ht', slug: 'play-ht', tagline: 'Voces IA con fine-tuning', category: 'audio', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://play.ht', api_available: true, avg_rating: 4.7, review_count: 5600, is_featured: false },
  { name: 'Resemble', slug: 'resemble', tagline: 'Clonación de voz con IA', category: 'audio', pricing_type: 'paid', price_monthly: 99, website_url: 'https://resemble.ai', api_available: true, avg_rating: 4.5, review_count: 2100, is_featured: false },
  { name: 'Wellsaid', slug: 'wellsaid', tagline: 'Voces para marcas con IA', category: 'audio', pricing_type: 'paid', price_monthly: 49, website_url: 'https://wellsaidlabs.com', api_available: true, avg_rating: 4.6, review_count: 3200, is_featured: false },
  { name: 'Otter', slug: 'otter-audio', tagline: 'Transcripción de audio con IA', category: 'audio', pricing_type: 'freemium', price_monthly: 10, website_url: 'https://otter.ai', api_available: true, avg_rating: 4.6, review_count: 7800, is_featured: false },
  { name: 'Whisper', slug: 'whisper', tagline: 'Transcripción open-source de OpenAI', category: 'audio', pricing_type: 'free', price_monthly: 0, website_url: 'https://openai.com/whisper', api_available: true, avg_rating: 4.8, review_count: 15600, is_featured: false },

  // WRITING / ESCRITURA
  { name: 'Grammarly', slug: 'grammarly', tagline: 'Corrección y escritura con IA', category: 'writing', pricing_type: 'freemium', price_monthly: 12, website_url: 'https://grammarly.com', api_available: true, avg_rating: 4.8, review_count: 28900, is_featured: true },
  { name: 'Quillbot', slug: 'quillbot', tagline: 'Parafraseador y reescritor con IA', category: 'writing', pricing_type: 'freemium', price_monthly: 9, website_url: 'https://quillbot.com', api_available: true, avg_rating: 4.7, review_count: 19800, is_featured: false },
  { name: 'ProWritingAid', slug: 'prowritingaid', tagline: 'Editor de escritura profesional con IA', category: 'writing', pricing_type: 'paid', price_monthly: 79, website_url: 'https://prowritingaid.com', api_available: false, avg_rating: 4.6, review_count: 6700, is_featured: false },
  { name: 'LanguageTool', slug: 'languagetool', tagline: 'Corrector multilingual con IA', category: 'writing', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://languagetool.org', api_available: true, avg_rating: 4.5, review_count: 11200, is_featured: false },
  { name: ' Hemingway', slug: 'hemingway', tagline: 'Escritura clara y directa', category: 'writing', pricing_type: 'free', price_monthly: 0, website_url: 'https://hemingwayapp.com', api_available: false, avg_rating: 4.7, review_count: 15600, is_featured: false },

  // SALES / VENTAS
  { name: 'Salesforce Einstein', slug: 'salesforce-einstein', tagline: 'IA para CRM de Salesforce', category: 'sales', pricing_type: 'paid', price_monthly: 150, website_url: 'https://salesforce.com', api_available: true, avg_rating: 4.6, review_count: 18900, is_featured: true },
  { name: 'HubSpot Sales Hub', slug: 'hubspot-sales', tagline: 'Ventas con IA en HubSpot', category: 'sales', pricing_type: 'freemium', price_monthly: 50, website_url: 'https://hubspot.com/products/sales', api_available: true, avg_rating: 4.5, review_count: 8900, is_featured: false },
  { name: 'Gong', slug: 'gong', tagline: 'Inteligencia de ventas con IA', category: 'sales', pricing_type: 'paid', price_monthly: 200, website_url: 'https://gong.io', api_available: true, avg_rating: 4.8, review_count: 6700, is_featured: false },
  { name: 'Outreach', slug: 'outreach', tagline: 'Automatización de ventas con IA', category: 'sales', pricing_type: 'paid', price_monthly: 100, website_url: 'https://outreach.io', api_available: true, avg_rating: 4.6, review_count: 5400, is_featured: false },
  { name: 'Apollo', slug: 'apollo', tagline: 'G新郎 de leads con IA', category: 'sales', pricing_type: 'freemium', price_monthly: 49, website_url: 'https://apollo.io', api_available: true, avg_rating: 4.7, review_count: 7800, is_featured: false },
  { name: 'Clay', slug: 'clay', tagline: 'Enriquecimiento de datos con IA', category: 'sales', pricing_type: 'paid', price_monthly: 134, website_url: 'https://clay.com', api_available: true, avg_rating: 4.6, review_count: 3400, is_featured: false },

  // HR / RRHH
  { name: 'Workday', slug: 'workday', tagline: 'Gestión de personas con IA', category: 'hr', pricing_type: 'contact', price_monthly: 0, website_url: 'https://workday.com', api_available: true, avg_rating: 4.5, review_count: 8900, is_featured: false },
  { name: 'BambooHR', slug: 'bamboohr', tagline: 'HR para pymes con IA', category: 'hr', pricing_type: 'paid', price_monthly: 6, website_url: 'https://bamboohr.com', api_available: true, avg_rating: 4.7, review_count: 5400, is_featured: false },
  { name: 'Lattice', slug: 'lattice', tagline: 'Gestión de rendimiento con IA', category: 'hr', pricing_type: 'paid', price_monthly: 9, website_url: 'https://lattice.com', api_available: true, avg_rating: 4.6, review_count: 3200, is_featured: false },
  { name: 'Textio', slug: 'textio', tagline: 'Hiring con IA inclusiva', category: 'hr', pricing_type: 'paid', price_monthly: 99, website_url: 'https://textio.com', api_available: true, avg_rating: 4.5, review_count: 2300, is_featured: false },
  { name: 'Pymetrics', slug: 'pymetrics', tagline: 'Talent matching con IA', category: 'hr', pricing_type: 'paid', price_monthly: 200, website_url: 'https://pymetrics.com', api_available: true, avg_rating: 4.4, review_count: 1200, is_featured: false },

  // FINANCE / FINANZAS
  { name: 'Intuit AI', slug: 'intuit-ai', tagline: 'Contabilidad y finanzas con IA', category: 'finance', pricing_type: 'paid', price_monthly: 50, website_url: 'https://intuit.com', api_available: true, avg_rating: 4.7, review_count: 12300, is_featured: false },
  { name: 'Xero', slug: 'xero', tagline: 'Contabilidad en la nube con IA', category: 'finance', pricing_type: 'paid', price_monthly: 35, website_url: 'https://xero.com', api_available: true, avg_rating: 4.6, review_count: 7800, is_featured: false },
  { name: 'Pilot', slug: 'pilot', tagline: 'Contabilidadpara startups con IA', category: 'finance', pricing_type: 'paid', price_monthly: 300, website_url: 'https://pilot.com', api_available: true, avg_rating: 4.5, review_count: 2100, is_featured: false },
  { name: 'Brex', slug: 'brex', tagline: 'Gastos corporativos con IA', category: 'finance', pricing_type: 'free', price_monthly: 0, website_url: 'https://brex.com', api_available: true, avg_rating: 4.7, review_count: 4500, is_featured: false },

  // RESEARCH / INVESTIGACION
  { name: 'Consensus', slug: 'consensus', tagline: 'Búsqueda académica con IA', category: 'research', pricing_type: 'free', price_monthly: 0, website_url: 'https://consensus.app', api_available: false, avg_rating: 4.7, review_count: 3400, is_featured: true },
  { name: 'Elicit', slug: 'elicit', tagline: 'Investigación asistida por IA', category: 'research', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://elicit.com', api_available: false, avg_rating: 4.8, review_count: 5600, is_featured: false },
  { name: 'Scopus', slug: 'scopus', tagline: 'Base de datos académico con IA', category: 'research', pricing_type: 'contact', price_monthly: 0, website_url: 'https://scopus.com', api_available: true, avg_rating: 4.6, review_count: 8900, is_featured: false },
  { name: 'Semantic Scholar', slug: 'semantic-scholar', tagline: 'Búsqueda de papers con IA', category: 'research', pricing_type: 'free', price_monthly: 0, website_url: 'https://semanticscholar.org', api_available: true, avg_rating: 4.7, review_count: 11200, is_featured: false },

  // OTHER
  { name: 'Zapier', slug: 'zapier', tagline: 'Automatización sin código con IA', category: 'other', pricing_type: 'freemium', price_monthly: 20, website_url: 'https://zapier.com', api_available: true, avg_rating: 4.7, review_count: 25600, is_featured: true },
  { name: 'Make', slug: 'make', tagline: 'Automatización visual con IA', category: 'other', pricing_type: 'freemium', price_monthly: 9, website_url: 'https://make.com', api_available: true, avg_rating: 4.8, review_count: 18900, is_featured: false },
  { name: 'n8n', slug: 'n8n', tagline: 'Automatización open-source con IA', category: 'other', pricing_type: 'free', price_monthly: 0, website_url: 'https://n8n.io', api_available: true, avg_rating: 4.7, review_count: 7800, is_featured: false },
  { name: 'Airtable', slug: 'airtable', tagline: 'Base de datos flexible con IA', category: 'other', pricing_type: 'freemium', price_monthly: 10, website_url: 'https://airtable.com', api_available: true, avg_rating: 4.7, review_count: 19800, is_featured: false },
  { name: 'Segment', slug: 'segment', tagline: 'Customer data platform con IA', category: 'other', pricing_type: 'paid', price_monthly: 120, website_url: 'https://segment.com', api_available: true, avg_rating: 4.5, review_count: 6700, is_featured: false },
  { name: 'Pipedrive', slug: 'pipedrive', tagline: 'CRM de ventas con IA', category: 'other', pricing_type: 'paid', price_monthly: 15, website_url: 'https://pipedrive.com', api_available: true, avg_rating: 4.6, review_count: 11200, is_featured: false },
  { name: 'monday.com', slug: 'monday', tagline: 'Gestión de trabajo con IA', category: 'other', pricing_type: 'freemium', price_monthly: 9, website_url: 'https://monday.com', api_available: true, avg_rating: 4.6, review_count: 14500, is_featured: false },
  { name: 'Slack AI', slug: 'slack-ai', tagline: 'Colaboración con IA en Slack', category: 'other', pricing_type: 'paid', price_monthly: 8, website_url: 'https://slack.com', api_available: true, avg_rating: 4.5, review_count: 18900, is_featured: false },
  { name: 'Microsoft Copilot', slug: 'ms-copilot', tagline: 'IA integrada en Microsoft 365', category: 'other', pricing_type: 'paid', price_monthly: 30, website_url: 'https://microsoft.com/copilot', api_available: true, avg_rating: 4.6, review_count: 23400, is_featured: true },
  { name: 'Google Gemini', slug: 'google-gemini', tagline: 'IA de Google integrada en Workspace', category: 'other', pricing_type: 'freemium', price_monthly: 0, website_url: 'https://gemini.google.com', api_available: true, avg_rating: 4.7, review_count: 18900, is_featured: true },
];

// Add common fields
const seededTools = tools.map((tool, index) => ({
  id: `tool-${index + 1}`,
  ...tool,
  description: `${tool.name} - ${tool.tagline}`,
  features: ['Feature 1', 'Feature 2', 'Feature 3'],
  use_cases: ['Use case 1', 'Use case 2'],
  pros: ['Pro 1', 'Pro 2'],
  cons: ['Con 1', 'Con 2'],
  supported_languages: ['Inglés', 'Español'],
  integration_with: [],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}));

console.log(`Seeded ${seededTools.length} tools`);

// Export for use in the app
module.exports = { tools: seededTools, count: seededTools.length };