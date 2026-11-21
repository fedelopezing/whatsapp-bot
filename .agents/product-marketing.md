# Product Marketing Context

**Document version:** v1
**Last updated:** 2026-11-21

## Product Overview
**One-liner:** Bot de WhatsApp con IA llave en mano sobre la API oficial de Meta para pymes en Paraguay que califica consultas 24/7 y deriva leads listos para cerrar.
**What it does:** Motor multi-tenant desarrollado por Puntocode (NestJS + PostgreSQL + WhatsApp Cloud API + OpenRouter + Resend) que atiende conversaciones de WhatsApp en español natural paraguayo sin menús numéricos rígidos. Responde dudas comerciales reales del negocio, recolecta los datos clave del cliente (nombre, necesidad, preferencia de contacto) y, cuando el lead está listo, dispara una alerta inmediata al equipo humano por WhatsApp y correo electrónico pausando el bot durante 24 horas (TTL configurable). Soporta negocios de 1 perfil o múltiples marcas/áreas desde un mismo número mediante botones interactivos sin consumo de tokens y enrutamiento por palabras clave o enlaces `wa.me`.
**Product category:** Automatización de WhatsApp con IA / Chatbot conversacional B2B gestionado
**Product type:** Servicio B2B llave en mano / SaaS gestionado (Managed AI Bot Engine)
**Business model:** Setup inicial (implementación, diseño de *System Prompt*/perfiles y conexión oficial a Meta WhatsApp Cloud API) + abono mensual fijo por mantenimiento, hosting y consumo de IA.

## Target Audience
**Target companies:** Pymes y negocios de servicios o comercio en Paraguay (clínicas médicas/odontológicas, estudios profesionales, inmobiliarias, tiendas/e-commerce, servicios técnicos y comercios locales) con flujo constante de consultas por WhatsApp.
**Decision-makers:** Dueños de pymes, gerentes comerciales o responsables de atención al cliente y ventas.
**Primary use case:** Responder al instante consultas entrantes por WhatsApp (incluyendo campañas de Meta Ads y Google Ads), calificar al prospecto y entregarlo listo al vendedor/recepcionista sin perder oportunidades fuera de horario.
**Jobs to be done:**
- Atender consultas de clientes en segundos las 24 horas sin sonar como un robot de "marcá 1, 2 o 3".
- Filtrar curiosos y recolectar los datos clave (nombre, servicio/producto, zona o presupuesto) antes de pasar el chat a una persona.
- Evitar bloqueos de línea usando la API oficial de Meta en lugar de herramientas no oficiales.
**Use cases:**
- **Clínicas y consultorios:** Responder dudas de horarios/servicios, pedir nombre, motivo y horario preferido, y derivar el turno listo a recepción.
- **Negocios con múltiples áreas o marcas:** Enrutar al usuario con botones interactivos o links `wa.me` hacia el perfil correcto (ej. Desarrollo Web vs. Impresión 3D, o Ventas vs. Soporte).
- **Campañas de Meta/Google Ads hacia WhatsApp:** Recibir formularios prearmados o mensajes de anuncios, responder al instante y notificar al vendedor por WhatsApp + email.

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| Dueño de Pyme (Decision Maker / Financial Buyer) | No perder ventas, cuidar la imagen del negocio y tener costos previsibles en guaraníes/dólares | Pierde clientes que escriben a la noche o cuando el equipo está ocupado; no tiene tiempo para configurar plataformas complejas | Implementación llave en mano rápida, atención 24/7 con el tono real de su empresa y costo mensual claro sin riesgo de bloqueo |
| Responsable Comercial / Recepción (User / Champion) | Recibir clientes listos para cerrar sin responder 50 veces las mismas preguntas básicas | Se satura respondiendo "precio", "ubicación" y "horarios" todo el día por WhatsApp Business | El bot resuelve las dudas frecuentes, pide los 3 datos clave y le avisa por WhatsApp/email solo cuando el lead está listo para atender |

## Problems & Pain Points
**Core problem:** Las pymes invierten en publicidad o reciben consultas diarias por WhatsApp, pero tardan minutos u horas en responder (especialmente fuera de horario), haciendo que el cliente le escriba a la competencia.
**Why alternatives fall short:**
- Responder manualmente con WhatsApp Business no escala y deja huecos de atención por la noche o fines de semana.
- Los bots de menú numérico ("Marcá 1 para ventas") frustran al usuario y abandonan el chat.
- Plataformas extranjeras (ManyChat, Respond.io, Botmaker) cobran en USD, requieren curva de aprendizaje técnica y suelen sonar genéricas.
- Soluciones no oficiales (Evolution API, whatsapp-web.js, Baileys) dependen de escanear QR y exponen el número comercial del negocio a suspensiones de Meta.
**What it costs them:** Leads pagos perdidos en Meta/Google Ads, horas del equipo gastadas en preguntas repetitivas y ventas caídas por demora en la primera respuesta.
**Emotional tension:** Frustración de pagar pauta y ver mensajes sin cerrar, miedo a que un bot mal hecho espante a los clientes con respuestas robóticas o inventadas, y temor a perder su número de WhatsApp histórico por usar herramientas no oficiales.

## Competitive Landscape
**Direct:** Plataformas de chatbots y omnicanalidad (ManyChat, Respond.io, Botmaker) — fallan para la pyme local porque requieren configuración propia (DIY), soporte/documentación mayormente en inglés, precios en USD por contacto/asiento y prompts genéricos sin adaptación al español paraguayo.
**Direct (Agencias locales):** Agencias de marketing o software tradicionales — suelen cobrar caro por implementaciones lentas o flujos rígidos basados en árboles de decisión sin IA real ni handoff limpio.
**Secondary (Riesgo técnico):** Bots no oficiales basados en WhatsApp Web (Evolution API, whatsapp-web.js, Baileys) — fallan porque violan los términos de Meta y arriesgan el bloqueo permanente del número del negocio.
**Indirect:** Atención 100% manual con WhatsApp Business (mensajes de bienvenida y respuestas rápidas) — falla fuera de horario laboral y en picos de mensajes.

## Differentiation
**Key differentiators:**
- **API Oficial de WhatsApp Cloud (Meta):** Cero riesgo de baneo por conexión no oficial; soporte nativo para botones interactivos oficiales.
- **Servicio llave en mano + Español natural paraguayo:** Puntocode diseña el prompt con las reglas comerciales reales del negocio y voseo amable y sobrio ("contanos", "escribinos"), sin que el cliente toque código ni paneles complejos.
- **Derivación inteligente (`[HANDOFF_READY]`) con TTL de 24h:** Cuando el bot reúne los datos clave o el cliente pide un humano, notifica al instante por WhatsApp y correo (Resend) y se silencia automáticamente para que el humano converse sin interferencias.
- **Arquitectura Multi-Perfil con ahorro de tokens:** Los saludos genéricos en negocios multi-área muestran botones interactivos de WhatsApp sin gastar tokens de IA, activando el modelo recién cuando el usuario elige su área.
- **Reglas estrictas anti-alucinación:** Prompts calibrados para no inventar precios cerrados, plazos ni promociones falsas.
**How we do it differently:** En lugar de vender una herramienta vacía para que el dueño la programe, entregamos un motor multi-tenant probado en producción (que ya opera marcas reales como Puntocode y RANDOM) adaptado a las reglas, catálogo y tono exacto de cada negocio.
**Why that's better:** El cliente pasa de perder mensajes a tener un asistente confiable funcionando en días, con soporte técnico directo en Paraguay y costos predecibles.
**Why customers choose us:** Confianza local (Villa Elisa / Gran Asunción), seguridad de trabajar sobre la API oficial de Meta y resultados conversacionales naturales que realmente cierran consultas.

## Objections
| Objection | Response |
|-----------|----------|
| "Los bots responden cualquier cosa o inventan precios" | Configuramos reglas estrictas en el prompt con tu catálogo y condiciones reales: si algo requiere cotización a medida, el bot no inventa precios y deriva el chat directo a tu equipo. |
| "A mis clientes no les gusta hablar con un robot" | No usamos menús numéricos rígidos ("Marcá 1, 2, 3"). El bot responde en español natural de Paraguay, mensajes cortos y claros, y pasa la conversación a una persona apenas tiene los datos o si el cliente lo pide. |
| "¿Me pueden bloquear el número de WhatsApp?" | No, porque trabajamos exclusivamente con la API Oficial de WhatsApp Cloud de Meta, sin emuladores ni conexiones por código QR no autorizadas. |
| "Ya probé herramientas y son difíciles de configurar" | Es un servicio llave en mano: nosotros armamos el flujo, redactamos los prompts, conectamos Meta y dejamos todo funcionando. |

**Anti-persona:**
- Emprendedores que buscan una herramienta gratuita o "hazlo tú mismo" por pocos dólares sin acompañamiento.
- Negocios que quieren enviar spam masivo no solicitado por WhatsApp (el motor está enfocado en atención entrante y calificación de leads).

## Switching Dynamics
**Push:** Perder consultas fuera de horario, equipo saturado respondiendo lo mismo, o malas experiencias previas con bots de menú rígido / bloqueos por usar APIs no oficiales.
**Pull:** Atención inmediata 24/7 en español paraguayo natural, implementación llave en mano por un equipo local y derivación ordenada con resumen de datos del cliente.
**Habit:** "Siempre respondimos nosotros por WhatsApp Business y nos arreglamos así."
**Anxiety:** Miedo a que el bot responda mal a un cliente importante, choque con el vendedor cuando éste entra a responder, o complique la operación diaria. *(Mitigado con el silencio automático de 24h en `HUMAN_HANDOFF` y reseteo manual).*

## Customer Language
**How they describe the problem:**
- "Me escriben a la noche por los anuncios y cuando les contesto al día siguiente ya compraron en otro lado."
- "Pasamos todo el día respondiendo los mismos precios y horarios."
- "Probé un bot pero era muy robótico y la gente dejaba de contestar."
**How they describe us:**
- "Un asistente en WhatsApp que atiende como nosotros y me pasa el cliente listo para cerrar."
**Words to use:** llave en mano, API oficial de Meta, sin riesgo de bloqueo, español natural, sin menús rígidos, calificar consultas, derivación a tu equipo, atención 24/7.
**Words to avoid:** "revolucionario", "últimos cupos", "magia con IA", "reemplaza a tus vendedores", promesas de resultados garantizados sin evidencia.
**Glossary:**
| Term | Meaning |
|------|---------|
| Tenant | Negocio o cuenta de cliente configurada en el motor multi-tenant identificada por su `phone_number_id` de Meta. |
| Perfil IA | Sub-identidad o área dentro de un mismo número de WhatsApp (ej. Ventas vs. Soporte, o dos marcas del mismo grupo). |
| `HUMAN_HANDOFF` | Estado en el que el bot detecta `[HANDOFF_READY]`, notifica al equipo humano por WhatsApp/email y se pausa automáticamente (TTL default 24h) para que atienda una persona. |

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Cercano y paraguayo | Voseo natural, amable y profesional ("contanos", "escribinos", "podemos") | Informalidad excesiva, jerga callejera o español neutro robótico | "Contanos: ¿qué proyecto te gustaría armar?" |
| Concreto y claro | Mensajes cortos, fáciles de leer en WhatsApp, precios base reales ("desde") | Párrafos largos, tecnicismos innecesarios o rodeos | "Respondé consultas y pedí nombre completo, motivo y horario preferido." |
| Honesto y sobrio | Sin promesas falsas, sin escasez inventada ni exageraciones | "Últimos cupos", "100% garantizado", respuestas infladas | "Sin promesas falsas ni exageraciones. Mensajes cortos y fáciles de leer en WhatsApp." |

**Tone by context:**
- Support: Resolutivo, directo y sin rodeos.
- Launch: Claro y enfocado en casos de uso reales para pymes.
- Errors: Transparente, asumiendo el control y pasando a atención humana rápido.
- Sales: Consultivo, haciendo máximo 1 o 2 preguntas por mensaje para no abrumar.
- Social: Práctico, mostrando ejemplos reales de conversaciones y ahorro de tiempo.
**Terms we own:** Puntocode WhatsApp AI Bot Engine, derivación inteligente (`HUMAN_HANDOFF`).
**Never use (and why):** Urgencia falsa ("últimos cupos", "solo por hoy") o plazos/precios inventados — rompe la confianza del cliente B2B en Paraguay.

## Proof Points
**Metrics:**
- *Pendiente de documentar casos de clientes (sección lista para completar con tiempos de respuesta y tasas de derivación reales).*
**Customers:**
- Operación activa en producción para **Puntocode** (Desarrollo Web & Software) y **RANDOM | Premium 3D Prints** compartiendo un único número con enrutamiento multi-perfil.
**Testimonials:**
- *Pendiente de recopilar citas de clientes.*
**Value themes:**
| Theme | Proof |
|-------|-------|
| Seguridad operativa | Integración directa con WhatsApp Cloud API oficial de Meta y validación de firmas/tokens. |
| Flexibilidad multi-negocio | Arquitectura multi-tenant probada en producción con múltiples perfiles, palabras clave y formularios prearmados. |

## Goals
**Business goal:** Posicionar y vender el servicio de bot de WhatsApp con IA llave en mano (setup + abono mensual) a pymes de Paraguay como línea de producto recurrente de Puntocode.
**Conversion action:** Que el dueño o responsable comercial de la pyme escriba al WhatsApp de Puntocode (desde la web, anuncios o enlace directo) para probar el bot en vivo y solicitar una demo/cotización.
**Current metrics:** *Por definir (registrar baseline de demos solicitadas y clientes activos).*

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| | | | | |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v1 (2026-11-21) — Initial context.
