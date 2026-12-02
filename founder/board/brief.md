# Brief para el Directorio — Pivote de Puntocode al nicho inmobiliario en Gran Asunción

## 1. La idea del pivote
- **Producto:** Bot de WhatsApp con IA sobre la **API oficial de Meta** (sin códigos QR ni emuladores) para inmobiliarias y corredores de propiedades en Gran Asunción, Paraguay.
- **Qué hace:**
  1. Responde 24/7 en español paraguayo preguntas frecuentes de propiedades: precio, expensas, ubicación, requisitos (garantía, ingresos), mascotas y cochera.
  2. Califica automáticamente al interesado: zona de interés, presupuesto, compra o alquiler, y fecha/horario tentativo de visita.
  3. Deriva el lead calificado con todo el resumen al asesor correspondiente.
- **Cliente objetivo:** Inmobiliarias, desarrolladoras y corredores independientes en Gran Asunción que invierten en Meta Ads (Click-to-WhatsApp), Instagram o portales como InfoCasas y Clasipar, y pierden leads por demoras fuera de horario o saturación de curiosos.
- **Economía técnica conocida:** Costo directo de IA de **~US$5/mes por tenant** cubriendo hasta **60.000 respuestas/mes**. Operación multi-tenant centralizada.
- **Precio al cliente:** Aún por definir (abono mensual por inmobiliaria/tenant + posible implementación inicial).

## 2. Contexto competitivo (resumen de `founder/competitors.md`)
- **Directos (bots/IA WhatsApp en Paraguay):**
  - `Labia Bot`: API oficial de Meta, desde **US$49/mes** (sin setup, más cargos de Meta). Entiende *voseo* y *jopara*, incluye CRM/pipeline.
  - `Whaticket`: Híbrido (QR o API oficial), desde **US$49/mes** (3 usuarios, 1 WhatsApp, IA Wäbot con cupo limitado; +US$20/línea; tokens OpenAI aparte si excede). Trustpilot 4.5/5 (54 reseñas), pero reportes de desconexiones/baneos en modo QR.
  - `Hola ChatPro`: **QR sin API oficial**, **US$89–249/mes**.
  - `chatPro Paraguay`: **QR principal**, setup de **Gs. 4.500.000–38.000.000** + **Gs. 240.000/usuario/mes** (semestral).
  - `Cercai`, `Unify360`, `Porta (Converso CRM)`: API oficial a medida, sin precio público fijo.
- **Indirectos (CRMs inmobiliarios y omnicanales):**
  - `Kommo`: API oficial, **US$35/usuario/mes** Advanced (mínimo 6 meses = US$210/usuario). Trustpilot 2.5–3.0/5 por soporte lento y facturación rígida; Capterra 4.5/5.
  - `2clics`: **US$35,99–54,99/mes** (incluye web, sincronización InfoCasas y respuestas automáticas en el plan Pro).
  - `AlterEstate (Brik IA)`: ~**US$49/mes** (+~US$20/usuario extra), asistente Brik por WhatsApp.
  - `Tokko Broker` (4.9/5 Capterra), `Wasi` (~US$27/mes), `KiteProp`, `CRM RS` (Gs. 150.000/mes): gestionan inventario y portales, pero no traen IA conversacional autónoma en su base (requieren bots externos de ~US$90–150+/mes).
- **Sustituto principal:** Atención manual con `WhatsApp Business App` (gratis). Quejas: leads de Meta Ads perdidos fuera de horario (después de 5–30 min cae la conversión), chats atrapados en celulares personales de corredores, y riesgo de bloqueo de cuenta sin soporte humano en Meta (Trustpilot 1.4–1.5/5 en 1.700+ reseñas).

## 3. Lo que el directorio debe responder
Evaluar este pivote y definir **qué condiciones concretas debe cumplir el primer piloto** en Gran Asunción para que sea ganador.
