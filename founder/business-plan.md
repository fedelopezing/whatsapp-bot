# Puntocode WhatsApp AI Bot Engine · Vertical Inmobiliaria · Plan de Negocio

**Veredicto: Profitable** *(computado desde `numbers.json` y `panel-v2/results.json`)*

- ✓ Cada client-month gana US$20.92 antes de costos fijos (53% de contribución).
- ✓ Ganancia operativa Año 1: US$2,502.
- ✓ El equilibrio es 3 client-months frente a una capacidad de 60.
- ✓ 7 de 20 compradores simulados compran la Oferta v2 (35%, umbral mínimo 25%).
- ℹ Referencia histórica Pitch v1 (Gs. 150.000 sin Coexistence, descartado): 4/50 (8%).

| Número clave | Valor |
| --- | ---: |
| Precio | US$39.56 por client-month (Gs. 250.000) |
| Margen neto al plan | 47% por client-month |
| Punto de equilibrio | 3 client-months |
| Ganancia operativa Año 1 | US$2,502 |
| Inversión inicial (startup) | US$350 |
| Caja necesaria antes de autofinanciarse | US$407 |
| Recupero del startup | Mes 7 |
| Panel de compradores (Oferta v2) | 7 compran · 13 pasan (35%) |

## La idea

- **Qué es.** Bot de WhatsApp con IA sobre la API oficial de Meta que responde las 24 horas en español paraguayo preguntas frecuentes de propiedades (precio, expensas, ubicación, requisitos, mascotas, cochera), califica al interesado (zona, presupuesto, compra o alquiler, fecha de visita) y deriva el lead listo al asesor correspondiente.
- **Para quién.** Inmobiliarias, desarrolladoras y corredores de propiedades en Gran Asunción / Paraguay que captan consultas por WhatsApp desde Meta Ads (Click-to-WhatsApp), Instagram o portales inmobiliarios (InfoCasas, Clasipar).
- **Qué vende y a qué precio.** Implementación inicial (conexión a API oficial de Meta, carga de catálogo/reglas y derivación a asesores) más abono mensual fijo por inmobiliaria (tenant). El precio comercial todavía está por definir (la referencia de mercado en `founder/competitors.md` va de US$35,99/mes a US$149/mes).
- **Dónde y cómo se entrega.** Servicio prestado desde Gran Asunción (Villa Elisa / Asunción) sobre un servidor centralizado multi-tenant con la Cloud API oficial de Meta, sin emuladores ni conexiones no oficiales por QR.
- **Presupuesto y restricciones.** Costo directo de IA de ~US$5/mes por tenant para hasta 60.000 respuestas mensuales. Atención entrante basada en información aprobada por la inmobiliaria y derivación humana al asesor cuando el interesado califica o pide visita.

## Resumen Ejecutivo

**Puntocode Inmo** es un asistente de WhatsApp con IA sobre la API oficial de Meta (Coexistence) para inmobiliarias, desarrolladoras y corredores de propiedades en Gran Asunción que captan consultas desde Meta Ads, Instagram, InfoCasas y Clasipar. Responde en menos de 10 segundos las 24 horas en español paraguayo (*voseo*), califica compra/alquiler, zona, presupuesto y fecha de visita, y entrega el lead listo al asesor sin que el cliente pierda su WhatsApp Business del celular ni cambie de CRM.

**Veredicto computado (sobre la Oferta v2 a Gs. 250.000/mes + IVA):** **Profitable** (Rentable en las proyecciones). Margen neto al plan (28 clientes) de **47%** (contribución de **US$20,92** por cliente-mes, **53%**), punto de equilibrio en **3 clientes activos** y ganancia operativa Año 1 de **+US$2.502** (**+US$2.152** tras recuperar el startup de **US$350** en el Mes 7). *(Nota: sobre el pitch descartado v1 a Gs. 150.000/mes sin Coexistence, la tasa de compra fue 8% —4/50— y el modelo no recuperaba el startup en Año 1.)*

**En qué coincidieron y dónde difirieron el directorio y el panel:** Ambos coincidieron en que el dolor de perder leads nocturnos y de fin de semana es agudo, y que el mayor freno no es el precio sino el miedo a perder el WhatsApp del celular, las alucinaciones de precios/expensas y la doble carga de fichas. Al sumar **Meta Coexistence** + demo previa con avisos reales + planilla compartida + Garantía SLA, la compra simulada subió de **10% a 35%** (7/20). La principal divergencia quedó para la fase pospiloto: `Product` exige no tocar CRMs al inicio, mientras `Monopoly` y los compradores con `Tokko`/`2clics`/`KiteProp` piden sincronización automática para no mantener planillas paralelas.

**Mayor riesgo y mitigación:** Que Meta cobre `US$0,0113/mensaje` por encima de 1.000 mensajes de servicio/mes fuera de anuncios *Click-to-WhatsApp*, o que las inmobiliarias no actualicen su planilla. Se mitiga conectando la tarjeta de Meta Business del propio cliente al dar el alta (evita que Puntocode absorba picos) y automatizando un recordatorio semanal con estado `Disponible / Reservada`.

**Qué se necesita para arrancar:** **US$407** de caja máxima proyectada (US$350 de startup + US$57 de déficit operativo meses 1–2), ejecutando primero la **prueba gratuita de 50 mensajes outbound por WhatsApp** (`US$0` en pauta) antes de encender los `US$200` de Meta Ads.

**La única prioridad de esta semana:** Armar el bot demo con 5 propiedades ficticias de Asunción y enviar los primeros **25 mensajes outbound** a inmobiliarias activas en Meta Ads Library e InfoCasas para agendar las primeras demos en vivo.

*(Los paneles son compradores simulados y los números son proyecciones; los clientes reales y cotizaciones finales los confirman. No constituye asesoramiento financiero, legal ni tributario.)*

## Acta del Directorio

**Veredicto:** **3 FUND IF** (`Offers`: 7/10 · `Monopoly`: 6/10 · `Product`: 7/10)  
**Puntaje promedio:** **6,7 / 10**  
**Memos individuales:** [Lente de Ofertas](board/offers.md) · [Lente de Monopolio](board/monopoly.md) · [Lente de Producto](board/product.md)

---

### 1. Riesgos compartidos por más de un miembro (ordenados por gravedad)

1. **Fricción oculta de implementación y "costuras rotas" (`Offers`, `Monopoly`, `Product`):** Los tres miembros coinciden en que el mayor riesgo operativo no es el bot en sí, sino sus bordes: (a) cómo migrar o convivir con el número de WhatsApp actual de la inmobiliaria en Meta Cloud API (que implica verificación comercial y dejar de usar la app estándar en ese teléfono si se migra la línea), (b) cómo mantener actualizados precios, expensas, disponibilidad y requisitos sin doble carga manual, y (c) cómo entregar el lead al corredor sin obligar al comprador a repetir datos.
2. **Falta de foso defensible y riesgo de quedar como commodity (`Offers`, `Monopoly`):** Ambos advierten que competir solo por "API oficial + tarifa plana barata" no alcanza. `Labia Bot` ya opera sobre la API oficial de Meta desde US$49/mes sin setup y entiende *voseo* y *jopara*; `2clics` (US$35,99–54,99/mes) y `KiteProp` ya tienen el inventario de propiedades adentro y podrían sumar un agente LLM nativo.
3. **Economía unitaria incompleta (`Offers`, `Monopoly`, `Product`):** El costo directo de IA (~US$5/mes por tenant para 60.000 respuestas) es solo una parte de la ecuación. Faltan modelar los cargos de Meta Cloud API por conversación, las horas humanas de onboarding/soporte local en Gran Asunción y el costo de adquisición (CAC).
4. **Credibilidad y experiencia conversacional (`Offers`, `Product`):** Si el bot alucina un precio, expensa o requisito de garantía, o interroga como un formulario rígido, el interesado abandona y el dueño vuelve a la atención manual.

#### Desacuerdos relevantes entre miembros
- **Tamaño del primer piloto (`Product` vs. `Monopoly`):** `Product` exige acotar el primer piloto a **1 sola inmobiliaria** para pulir de punta a punta las costuras de onboarding, actualización de fichas y traspaso al asesor antes de multiplicar errores. `Monopoly` pide probar rápido con **3 a 5 inmobiliarias pagas** en 30–45 días para validar distribución repetible y no quedar atrapado en un caso único.
- **Integraciones con portales/CRMs (`Product` vs. `Monopoly`):** `Product` insiste en decir "no" a construir módulos de CRM o integraciones complejas durante el piloto; `Monopoly` sostiene que sin una ventaja propietaria pospiloto (como lectura automática de fichas desde InfoCasas/2clics/Tokko o atribución de Meta Ads a visitas), un competidor puede copiar la propuesta en 6 meses.

---

### 2. Checklist de condiciones para aprobar el pivote y ganar el piloto

#### A. Condiciones previas y de oferta (antes de escalar)
- [ ] **Definir precio por tenant y margen completo** (`/founder-pricing` y `/founder-cfo`): modelar abono mensual, eventual fee de implementación, cargos de Meta Cloud API, horas de soporte humano local y CAC.
- [ ] **Validar demanda, volumen y tolerancia al bot** (`/founder-consumer`): medir cuántos leads mensuales entran fuera de horario en Gran Asunción, cuánto vale una operación perdida y qué porcentaje de compradores completa la calificación sin pedir un humano antes.
- [ ] **Empaquetar la oferta "llave en mano" sin cambio de CRM**: incluir configuración guiada de Meta Cloud API, carga inicial de catálogo/FAQ y una garantía medible de SLA (por ejemplo, mes sin cargo si no cumple tiempo de respuesta y derivación).

#### B. Condiciones del piloto ganador (ventana de 30–45 días en Gran Asunción)
- [ ] **Cliente objetivo correcto:** Iniciar con **1 inmobiliaria activa** para pulir el flujo end-to-end (`Product`) y escalar de inmediato a **3–5 inmobiliarias con pauta activa** en Meta Ads (Click-to-WhatsApp), Instagram o InfoCasas/Clasipar (`Monopoly`, `Offers`), con compromiso de pago o tarifa piloto definida (sin pilotos eternos gratis).
- [ ] **Despliegue en ≤ 48–72 horas:** Pasar de la firma a bot respondiendo en producción sobre campañas reales sin obligar a abandonar su CRM actual (`Tokko`, `2clics`, `Wasi`, `KiteProp` o planilla) ni exigir ingeniería a medida.
- [ ] **Velocidad y cobertura 24/7:** **100% de las consultas entrantes** respondidas en **< 5–10 segundos** (y siempre < 1 minuto) durante 30 días continuos, incluyendo noches (20:00–08:00) y fines de semana, con **cero caídas o bloqueos en Meta**.
- [ ] **Cero alucinaciones en datos críticos:** Tasa de error grave cercana a **0%** en precio, expensas, ubicación, cochera, mascotas y requisitos de garantía, operando con naturalidad en español paraguayo (*voseo*) y escalando al asesor cuando falte un dato.
- [ ] **Handoff limpio y adopción real de corredores:** El asesor recibe el lead calificado (zona, presupuesto, compra/alquiler, propiedad y horario tentativo de visita) de inmediato, sin que el comprador repita datos ni los corredores vuelvan al manejo manual.
- [ ] **Impacto comercial, retención paga y prueba social:** Recuperar o agendar al menos **1+ visita atribuible al bot** (o umbral acordado con el cliente), lograr que el cliente **renueve pagando el abono pleno** al cierre del piloto y obtener **testimonio/caso escrito** para futuros cierres.

#### C. Condición estratégica pospiloto (para evitar comoditización)
- [ ] **Construir al menos un activo difícil de copiar:** Antes de buscar los primeros 100 clientes, definir el diferencial propietario del vertical (sincronización automática de inventario desde portales/CRMs usados en Paraguay o atribución directa de anuncios de Meta Ads a visitas agendadas).

---

### 3. La versión más fuerte de este negocio según el directorio

La versión ganadora de Puntocode no es un "chatbot barato de US$5 de IA", sino un **sistema llave en mano de recuperación y calificación de leads inmobiliarios para Gran Asunción** que se enchufa en 48 horas delante de las campañas actuales de Meta Ads, Instagram e InfoCasas —sin obligar a la inmobiliaria a cambiar de CRM ni arriesgar su número con conexiones QR—, responde en segundos en español paraguayo sin inventar datos de fichas, entrega al asesor un comprador ya perfilado listo para visitar y se cobra por inmobiliaria (no por asiento de corredor) con un margen protegido por la API oficial de Meta y soporte local real.

## Competencia y Brecha

**Fecha de relevamiento:** 2 de diciembre de 2026.  
**Contexto Puntocode:** Bot de WhatsApp con IA sobre la **API oficial de Meta**, hasta **60.000 respuestas/mes** con un costo directo de IA de **US$5/mes por tenant**.  
**Segmento analizado:** Inmobiliarias, desarrolladoras y corredores de propiedades en Gran Asunción / Paraguay que captan consultas por WhatsApp desde Meta Ads, Instagram o portales (InfoCasas, Clasipar).

---

### 1. Tabla comparativa (ordenada por cercanía competitiva)

| Alternativa | Tipo | API Oficial Meta vs. QR | Precio público comparable | Qué incluye / alcance principal | Calificación pública |
| --- | --- | --- | --- | --- | --- |
| [Labia Bot](https://labiabot.com/) | Directo | **API oficial Meta** | Desde **US$49/mes** (sin setup; más cargos de Meta) | Agente IA 24/7 + CRM + pipeline. Entiende voseo y *jopara*. | N/D |
| [Whaticket](https://whaticket.com/) | Directo | **Híbrido (QR o API oficial Meta)** | **US$49/mes** base (3 usuarios, 1 WhatsApp; +US$20/línea extra; tokens OpenAI aparte si excede cupo) | Bandeja multiagente WhatsApp/IG/FB + chatbot por reglas + IA (Wäbot) con cupo limitado. | **4.5/5** ([Trustpilot](https://www.trustpilot.com/review/whaticket.com), 54 reseñas) |
| [Hola ChatPro](https://holachatpro.com/) | Directo | **QR (sin API oficial)** | **US$89/mes** Básico · **US$149/mes** Intermedio · **US$249/mes** Premium | IA conversacional sobre el WhatsApp actual del negocio, FAQ, agenda y recordatorios. | N/D |
| [chatPro Paraguay](https://chatpro.com.py/) | Directo | **QR principal** (API oficial a evaluar) | **Gs. 4.500.000–38.000.000** setup + **Gs. 240.000/usuario/mes** Avanzado (semestral) | CRM omnicanal local (webFactory EAS) con Salesbot sin código y embudos. | N/D |
| [Cercai](https://cercaipy.com/) | Directo | **API oficial Meta** | Sin precio público en vertical inmobiliaria (cotización por consultoría) | Solución IA a medida en Paraguay para inmobiliarias: calificación de leads y agenda de visitas. | N/D |
| [Unify360](https://unify360.cloud/) | Directo | **API oficial Meta** | Cotización personalizada (sin tarifa pública) | CRM omnicanal + agentes IA360 en Asunción (WTC) orientado a inmobiliarias y Meta Ads. | N/D |
| [Porta · Converso CRM](https://porta.com.py/) | Directo | **API oficial Meta** | Sin precio público de Converso (landing desde Gs. 3.000.000) | CRM de WhatsApp Business Cloud con IA 24/7 e inbox compartido en Paraguay. | N/D |
| [Kommo](https://www.kommo.com/) | Indirecto | **API oficial Meta** | **US$35/usuario/mes** Advanced (mín. 6 meses = US$210/usuario; Base US$25; Pro US$45; más Meta) | CRM conversacional con embudos visuales y Salesbot sin código para WhatsApp/IG/FB. | **4.5/5** ([Capterra](https://www.capterra.com/), ~270) · **2.5–3.0/5** ([Trustpilot](https://www.trustpilot.com/review/kommo.com), ~70) |
| [2clics](https://2clics.app/) | Indirecto | Módulo WhatsApp integrado | **US$35.99/mes** Avanzado (4 usuarios) · **US$54.99/mes** Profesional (6 usuarios) | CRM inmobiliario usado en Asunción con web incluida, embudo, sincronización InfoCasas y respuestas automáticas (Profesional). | N/D |
| [AlterEstate (Brik IA)](https://alterestate.com/) | Indirecto | WhatsApp + Inbox omnicanal | **~US$49/mes** base (+~US$20/usuario adicional) | CRM inmobiliario con asistente IA **Brik** en WhatsApp para buscar propiedades y agendar visitas. | N/D |
| [CRM RS](https://crmrs.net/) | Indirecto | Atención manual por WhatsApp | **Gs. 150.000/mes** | CRM inmobiliario local en Paraguay (leads, propiedades, comisiones) sin bot IA autónomo publicado. | N/D |
| [Wasi](https://wasi.co/) | Indirecto | Integración externa para bot | Desde **~US$27/mes** (plan Inicio; varía por país) | CRM inmobiliario con red MLS y portales; automatización avanzada de WhatsApp requiere terceros. | N/D |
| [Tokko Broker](https://www.tokkobroker.com/) | Indirecto | Integración externa para bot IA | Cotización en USD por usuarios/país (bots externos de terceros ~US$90–150+/mes) | CRM inmobiliario integral líder en LatAm y portales; sin bot IA conversacional nativo incluido en base. | **4.9/5** ([Capterra](https://www.capterra.com/)) |
| [KiteProp](https://www.kiteprop.com/) | Indirecto | Bandeja WhatsApp multiagente | Cotización por país/usuarios (15 días de prueba) | CRM inmobiliario con sincronización InfoCasas y WhatsApp compartido; sin bot IA autónomo destacado. | N/D |
| [WhatsApp Business App](https://business.whatsapp.com/) | Sustituto | App móvil estándar (manual) | **US$0** de software (costo = tiempo del corredor + leads perdidos de Meta Ads) | Respuestas rápidas, mensajes de ausencia, etiquetas y catálogo atendido por humanos. | **4.7/5** ([Capterra](https://www.capterra.com/), 16.000+) · **1.4–1.5/5** ([Trustpilot](https://www.trustpilot.com/), 1.700+) |

---

### 2. Rango de precios públicos (planes comparables de entrada con bot/automatización)

Considerando los proveedores con tarifa pública mensual comparable (excluyendo el sustituto gratuito y los proveedores sin tarifa pública):

| Segmento de precio | Menor | Mediana | Mayor | Muestra tomada |
| --- | ---: | ---: | ---: | --- |
| **Bots / CRMs con IA o automatización (USD/mes)** | **US$35,99/mes** (`2clics` Avanzado) | **US$49,00/mes** (`Labia Bot` / `Whaticket` / `AlterEstate`) | **US$149,00/mes** (`Hola ChatPro` Intermedio; Premium US$249) | 2clics Avanzado (35,99), Whaticket base (49), Labia Bot (49), AlterEstate base (49), 2clics Pro (54,99), Hola ChatPro Básico (89) e Intermedio (149) |
| **Proveedores locales en Guaraníes (Gs./mes)** | **Gs. 150.000/mes** (`CRM RS`, sin IA) | **Gs. 240.000/usuario/mes** (`chatPro` Avanzado, facturación semestral) | **Gs. 435.000/usuario/mes** (`chatPro` Empresarial) | CRM RS y chatPro Paraguay (excluye setup inicial de Gs. 4.5M–38M en chatPro) |

*Nota sobre costos ocultos en la muestra:*
- **Kommo** cobra por usuario con pago mínimo semestral adelantado (US$210 por usuario en plan Advanced, lo que para una inmobiliaria de 4 corredores implica **US$840 de desembolso inicial** solo en licencias).
- **Whaticket** exige pagar tokens propios de OpenAI si se supera el cupo de Wäbot, o créditos de US$25 por cada 1.000 mensajes masivos por QR.
- **chatPro Paraguay** cobra entre **Gs. 4.500.000 y Gs. 38.000.000** de implementación inicial única.

---

### 3. Mapa de posicionamiento

Ejes relevantes para el dueño o bróker de una inmobiliaria en Gran Asunción:
- **Eje X:** **Seguridad y estabilidad del canal** (Izquierda: Manual / QR no oficial con riesgo de baneo → Derecha: API Oficial de Meta sin riesgo de bloqueo por emulación)
- **Eje Y:** **Costo total de entrada y operación mensual** (Arriba: Alto setup o cobro por usuario → Abajo: Bajo costo / tarifa plana por inmobiliaria)

```text
                        COSTO ALTO (Setup alto o cobro por usuario/línea)
                                            ▲
   chatPro Paraguay                         │   Cercai / Unify360 (a medida)
   (QR + Gs. 4.5M-38M setup + por usuario)  │   Kommo (US$35/user, pago 6 meses)
                                            │   Tokko + Bot IA externo (~US$90-150+)
   Hola ChatPro (US$89-249/mes, QR)         │
 ───────────────────────────────────────────┼───────────────────────────────────────────►
  CANAL FRÁGIL (Manual / QR no oficial)     │         CANAL SEGURO (API Oficial Meta)
                                            │
   Whaticket QR (US$49 base, riesgo baneo)  │   Labia Bot (US$49/mes + Meta)
   CRM RS (Gs. 150k, manual)                │   [★ HUECO PARA PUNTOCODE ★]
   WhatsApp Business App (Gratis, manual)   │   (API oficial, tarifa plana por tenant,
                                            │    hasta 60k resp/mes con costo IA US$5)
                                            ▼
                        COSTO ACCESIBLE / TARIFA PLANA POR INMOBILIARIA
```

---

### 4. Quejas públicas y fricciones de los clientes (rankeadas)

Se revisaron reseñas públicas en **Trustpilot**, **Capterra**, **GitHub** y reportes de uso en **Paraguay/LatAm** para los principales competidores y el sustituto principal:

#### 1) Bloqueos de número y falta de soporte humano en WhatsApp Business / Meta (Sustituto y soluciones por QR)
- **Frecuencia:** Alta (1.700+ reseñas en [Trustpilot WhatsApp](https://www.trustpilot.com/), calificación promedio **1.4–1.5/5**).
- **Qué ocurre:** Las inmobiliarias que operan con la app gratuita o bots por código QR sufren suspensiones repentinas de su número comercial (el mismo que imprimieron en carteles, portales y Meta Ads) y no logran hablar con soporte humano.
- **Evidencia y citas:**
  - En los flujos por QR no oficiales (como las implementaciones QR de Whaticket o WhatsApp Web bots), los reportes técnicos en [GitHub](https://github.com/) y [Whaticket Help](https://whaticket.com/) documentan desconexiones súbitas cuando el QR deja de sincronizar o entra en bucle de carga tras actualizaciones de Meta.
  - La propia documentación de [WhatsApp](https://www.whatsapp.com/) aclara que si la app no muestra el botón *"Request review"*, el bloqueo es definitivo e inapelable.

#### 2) Soporte técnico lento y cobros/renovaciones rígidas en Kommo (Indirecto más usado con Meta Ads)
- **Frecuencia:** Alta en Trustpilot (~70 reseñas, **2.5–3.0/5**; contraste con **4.5/5** en [Capterra](https://www.capterra.com/) sobre ~270 reseñas).
- **Qué ocurre:** Los usuarios valoran el embudo visual, pero se quejan de soporte lento cuando hay fallos de integración, fallos en la app móvil y obligación de pago mínimo semestral/anual sin reembolsos.
- **Cita textual:**
  > *"I've been using Kommo CRM for a long time and have been paying for an annual subscription. In the past, whenever we had an issue, customer support representatives would actually ca..."* — Mehmet Emre Doğru ([Trustpilot](https://www.trustpilot.com/review/kommo.com), 1 estrella).

#### 3) Curva de aprendizaje, costos crecientes y falta de IA conversacional nativa en CRMs inmobiliarios (Tokko Broker / Wasi / 2clics)
- **Frecuencia:** Media (reseñas en [Capterra](https://www.capterra.com/) y análisis del sector en Paraguay). *Nota: tema marcado como fino (thin) en reseñas individuales de Trustpilot porque Tokko/Wasi concentran sus reseñas B2B en Capterra/Software Advice.*
- **Qué ocurre:** Tokko Broker (**4.9/5** en Capterra) y Wasi resuelven muy bien la publicación en portales (InfoCasas, Clasipar), pero no incluyen un bot de IA conversacional autónomo 24/7 en su plan base. Para tener IA en WhatsApp, la inmobiliaria debe contratar un segundo proveedor (p. ej. Chamba AI o PropIA a US$90–150+/mes adicionales) y pagar integraciones.

#### 4) Pérdida de leads de Meta Ads e InfoCasas por demora humana y chats dispersos (Sustituto manual)
- **Frecuencia:** Crítica en el mercado local paraguayo ([Cercai](https://cercaipy.com/), [Unify360](https://unify360.cloud/), [Dualtti](https://dualtti.com/)).
- **Qué ocurre:** Cuando un interesado escribe a las 21:00 o el fin de semana desde un anuncio Click-to-WhatsApp o desde InfoCasas, nadie responde en los primeros 5 minutos. Además, si cada corredor atiende desde su celular personal con WhatsApp Business, la inmobiliaria pierde el historial y la trazabilidad si el corredor se va.

#### 5) Costos ocultos de tokens / mensajes o setup prohibitivo en proveedores locales
- **Frecuencia:** Media (evidencia directa en páginas de precios).
- **Qué ocurre:** `chatPro Paraguay` exige entre **Gs. 4.500.000 y Gs. 38.000.000** de setup inicial y cobra por usuario semestralmente; `Whaticket` cobra extras por línea adicional (US$20/mes) y obliga a conectar una API key propia de OpenAI si se supera el cupo mensual.

---

### 5. La brecha que Puntocode puede adueñarse (The Gap)

Ningún competidor en Gran Asunción combina hoy **las cuatro piezas juntas** para una inmobiliaria o corredor:

1. **API Oficial de Meta sin riesgo de baneo por QR:** Descarta de plano el mayor miedo de `Hola ChatPro`, `chatPro` (en modo QR) y `Whaticket` QR, donde perder el número publicado en carteles y Meta Ads paraliza las ventas.
2. **Estructura de costos disruptiva (costo IA de US$5/mes por tenant hasta 60.000 respuestas/mes):**
   - Mientras `Kommo` exige US$35/usuario/mes por 6 meses adelantados, `Hola ChatPro` cobra US$89–249/mes por QR, y `chatPro` cobra millones de guaraníes de setup, Puntocode tiene un costo variable de IA de apenas **US$5/mes** por inmobiliaria cubriendo hasta **60.000 respuestas mensuales** (suficiente para atender picos masivos de campañas de Meta Ads e InfoCasas sin cobrar tokens aparte ni penalizar por cantidad de corredores).
3. **Precio por inmobiliaria (tenant) y no por asiento de corredor:** Las inmobiliarias en Paraguay suelen tener entre 2 y 10 corredores independientes o comisionistas. Cobrar por usuario (como `Kommo` o `chatPro`) frena la adopción; un abono por tenant con derivación a los asesores resuelve el dolor sin castigar el crecimiento del equipo.
4. **Enfoque puntual en el embudo Meta Ads / Instagram / Portales → WhatsApp (sin obligar a cambiar de CRM):** Si la inmobiliaria ya usa `Tokko`, `2clics`, `Wasi`, `KiteProp` o una planilla, Puntocode no le exige migrar todo su inventario para empezar: responde en <5 segundos en español paraguayo, califica (compra vs. alquiler, zona de Gran Asunción, presupuesto, financiación/contado), y deriva el lead calificado al corredor indicado.

---

### 6. La amenaza (The Threat)

- **Quién puede copiar más rápido:**
  1. **Labia Bot (`labiabot.com`):** Ya opera sobre la API oficial de Meta, ya entiende *voseo* y *jopara*, no cobra setup y parte en **US$49/mes**. Si lanza plantillas específicas para inmobiliarias paraguayas (integración con InfoCasas o fichas de propiedades), compite cabeza a cabeza en el mismo segmento de precio y canal.
  2. **2clics / KiteProp / AlterEstate (Brik):** Ya tienen el inventario de propiedades de las inmobiliarias de Asunción adentro. Si `2clics` (US$35.99–54.99/mes) o `KiteProp` incorporan un agente LLM nativo sobre Meta Cloud API sin costo extra significativo, la inmobiliaria preferirá no sumar otro proveedor.
- **Cómo defenderse:**
  - Ganar velocidad de implementación ("listo en 48 horas con las campañas actuales de Meta Ads del cliente, sin tocar su CRM"), ofrecer soporte humano local en Gran Asunción (lo que más falla en Kommo y Meta) y anclar el valor en **cero leads perdidos fuera de horario** con derivación limpia al corredor.

## Panel de Compradores (Oferta v2)

**7 buy · 13 pass** (35% buy) out of 20 simulated buyers. Seed 42, so the same cards can be dealt again.

These are simulated buyers, not customers. Use this to find objections and weak spots, then confirm the big ones with real people before you spend.

### By segment

| group | buyers | buy rate |
| --- | ---: | ---: |
| Agente independiente con pauta en Meta Ads | 6 | 67%  (thin) |
| Broker con 3-10 asesores | 6 | 33%  (thin) |
| Dueño de inmobiliaria chica/mediana | 8 | 13% |

### By buying behaviour

| group | buyers | buy rate |
| --- | ---: | ---: |
| Urgido por leads perdidos | 4 | 100%  (thin) |
| Cauteloso con su número | 4 | 50%  (thin) |
| Sensible al precio | 3 | 33%  (thin) |
| Ya usa CRM inmobiliario | 4 | 0%  (thin) |
| Escéptico de la IA | 3 | 0%  (thin) |
| Líder de equipo disperso | 2 | 0%  (thin) |

### By income

| group | buyers | buy rate |
| --- | ---: | ---: |
| under $41,000 | 6 | 67%  (thin) |
| $91,000 and up | 7 | 29%  (thin) |
| $41,000 to $91,000 | 7 | 14%  (thin) |

### Why they pass

| reason | buyers | in their words |
| --- | ---: | --- |
| trust | 7 | "Aunque el precio está bien y me serviría cuando estoy en visitas o manejando por Asunción, sigo desconfiando de que un bot de IA suene natural y no espante a clientes de InfoCasas o Meta Ads. Tampoco me termina de convencer conectar el número principal de mi inmobiliaria sin comprobar primero cómo maneja consultas reales." (P004) · "El precio es muy accesible y sé que estoy perdiendo plata de Meta Ads a la noche, pero no me animo a conectar el número que tengo impreso en todos mis carteles y portales a un sistema nuevo sin haberlo visto funcionando antes. Tampoco me queda claro cómo cinco asesores en la calle van a retomar el chat desde el mismo WhatsApp sin pisarse o terminar escribiendo desde sus números personales." (P011) |
| convenience | 4 | "Aunque prometen que no hay doble carga, igual me hacen mantener una planilla compartida aparte cada vez que cambia un precio o se alquila una propiedad, y yo ya cargo todo en mi CRM. Como agente independiente que ya paga pauta en Meta, no voy a duplicar trabajo ni arriesgar mi WhatsApp Business sin una integración directa con mi sistema." (P003) · "Aunque prometen cero doble carga, en la práctica tengo que mantener actualizada una planilla aparte cada vez que cambia un precio o se alquila una propiedad que ya cargo en mi CRM. Con 30 o más propiedades moviéndose, nadie de mi equipo va a actualizar dos lugares al mismo tiempo." (P005) |
| price | 2 | "Hoy ya nos arreglamos con WhatsApp Business gratis y no quiero sumar otro abono fijo de Gs. 250.000 más IVA al mes si no me garantiza cierres. Además me genera carga tener que actualizar una planilla aparte cuando ya cargamos todo en el CRM y los portales." (P002) · "Como agente independiente, pagar Gs. 250.000 más IVA fijos todos los meses por un paquete pensado para hasta cinco asesores me resulta caro frente a usar WhatsApp Business gratis con respuestas rápidas." (P010) |

### Why they buy

| reason | buyers | in their words |
| --- | ---: | --- |
| need | 7 | "Por Gs. 250.000 al mes el costo es mínimo frente a lo que perdemos cuando entran consultas de Meta Ads o InfoCasas mientras estoy manejando o en visitas, y poder probarlo con mis propios avisos antes de conectar nuestro número principal me da tranquilidad para arrancar." (P001) · "Cada consulta de Meta Ads que queda sin respuesta a la noche o el fin de semana es plata de pauta tirada a la basura, y Gs. 250.000 por mes para hasta cinco asesores es menos de lo que pierdo en un par de días de anuncios mal atendidos. Además, poder probarlo primero con mis avisos antes de conectar mi número y tener 14 días gratis me saca el miedo inicial." (P006) |

### What would flip a no

- Que salga alrededor de Gs. 120.000 al mes o se cobre por visita calificada agendada, y que lea las propiedades directo de nuestro CRM o portales sin mantener otra planilla.
- Que se sincronice automáticamente con mi CRM (Tokko, Wasi, 2clics o KiteProp) sin usar planillas aparte, y ver funcionando en vivo Meta Coexistence en un celular real antes de conectar mi número.
- Probarlo en vivo con mis propias propiedades frente a consultas desordenadas o audios y ver que responde como un asesor real, más la referencia de otro corredor de Gran Asunción que ya lo use sin problemas en su WhatsApp.
- Que se conecte directo al feed XML o API de mi CRM actual para tomar precios y disponibilidad automáticamente sin tener que mantener ninguna planilla aparte.
- Un plan individual mucho más económico para un solo agente (alrededor de Gs. 100.000 al mes) o que tome los cambios directo de mis portales sin planilla extra.
- Ver andando en vivo el sistema en otra inmobiliaria de Gran Asunción con varios asesores atendiendo desde el mismo número sin bloqueos, o probarlo primero un mes solo con un número secundario exclusivo para pauta antes de tocar mi línea principal.
- Que me muestren en vivo cómo se asigna cada lead a un asesor puntual (con opción para más de 5 corredores) para que continúe la charla desde el mismo número de la inmobiliaria con el historial completo y un registro claro para mí de quién respondió cada consulta.
- Probar una charla real con casos difíciles de alquiler y compra en español paraguayo donde no parezca un robot, y ver cómo le llega el lead resumido y ordenado a cada corredor sin cambiar su celular.
- Ver primero una prueba en vivo con mis propios avisos antes de tocar mi línea para comprobar que no inventa montos, hablar con alguna inmobiliaria de Gran Asunción que ya lo esté usando sin bloqueos ni pérdida de chats, y tener claro que puedo desconectarlo y volver atrás al instante.
- Probarlo en vivo hablando como un cliente real de Asunción sobre mis propios avisos —en un número de prueba aparte— y ver que de verdad contesta natural, sin sonar a bot, y que otro colega del rubro ya lo esté usando sin quejas.
- Que se conecte de forma nativa o por feed automático a nuestro CRM (Tokko, 2clics, Wasi o KiteProp) sin tener que tocar ni actualizar ninguna planilla paralela, y que contemple equipos de hasta 10 asesores.
- Ver una conversación real y completa de otra inmobiliaria de Asunción usando este sistema con leads de Meta Ads sin que el cliente note que habla con un bot, y que se sincronice directo con nuestro CRM sin usar planillas.
- Que se conecte directo con mi CRM actual (Tokko, Wasi, 2clics o KiteProp) para leer precios y disponibilidad sin tocar ninguna planilla, y ver en una prueba real que conversa natural sin parecer un robot.

20 buyers gave all four price answers.

## Panel de Compradores (Línea base v1)

**4 buy · 46 pass** (8% buy) out of 50 simulated buyers. Seed 42, so the same cards can be dealt again.

These are simulated buyers, not customers. Use this to find objections and weak spots, then confirm the big ones with real people before you spend.

### By segment

| group | buyers | buy rate |
| --- | ---: | ---: |
| Agente independiente con pauta en Meta Ads | 15 | 13% |
| Dueño de inmobiliaria chica/mediana | 20 | 10% |
| Broker con 3-10 asesores | 15 | 0% |

### By buying behaviour

| group | buyers | buy rate |
| --- | ---: | ---: |
| Urgido por leads perdidos | 11 | 36% |
| Cauteloso con su número | 9 | 0% |
| Sensible al precio | 8 | 0% |
| Ya usa CRM inmobiliario | 9 | 0% |
| Escéptico de la IA | 7 | 0%  (thin) |
| Líder de equipo disperso | 6 | 0%  (thin) |

### By income

| group | buyers | buy rate |
| --- | ---: | ---: |
| $44,000 to $91,000 | 17 | 18% |
| under $44,000 | 15 | 7% |
| $91,000 and up | 18 | 0% |

### Why they pass

| reason | buyers | in their words |
| --- | ---: | --- |
| trust | 34 | "El precio de Gs. 150.000 me cierra bien si recupero consultas de mi pauta en Meta Ads, pero hoy me manejo con WhatsApp Business y no me animo a conectar mi número principal de los carteles y portales sin estar segura de que no se bloquee ni invente datos." (P001) · "Como agente independiente, todo mi negocio pasa por mi WhatsApp Business en el celular y no me animo a conectarlo a la API oficial de Meta sin saber si pierdo la app o mis chats. Además, ya invierto en pauta de Meta Ads y prefiero evitar otro abono fijo de Gs. 150.000/mes mientras pueda contestar con respuestas rápidas gratis." (P003) |
| habit | 5 | "Ya me arreglo con WhatsApp Business gratis y mi CRM actual, y aunque a veces me escriben a las diez de la noche o los domingos por Meta Ads e InfoCasas, no quiero sumar otra herramienta si no sé cómo va a tomar los datos de mis propiedades. Que no me obligue a cambiar de CRM no significa que no tenga que cargar todo dos veces." (P011) · "Hoy ya nos arreglamos con WhatsApp Business gratis y nuestro CRM, y entre los asesores vamos respondiendo las consultas cuando se puede. Prefiero no sumar otro abono mensual fijo por algo que hoy resolvemos sin pagar extra." (P013) |
| convenience | 4 | "Necesito resolver urgente los mensajes de noche y fines de semana de Meta Ads e InfoCasas, pero no me meto en algo nuevo si no me queda claro cómo se mantienen al día las propiedades sin duplicar trabajo. Con 3 a 10 asesores, si el bot no se actualiza solo cuando cambia un precio, una expensa o se alquila una unidad, terminamos pasando vergüenza o cargando todo dos veces." (P019) · "El precio es muy accesible, pero ya uso CRM y la propuesta no deja claro cómo lee mis propiedades sin obligarme a cargarlas dos veces ni cómo toma la charla el asesor sin escribirle al cliente desde otro número." (P031) |
| price | 3 | "Como trabajo independiente y ya pago pauta en Meta Ads, trato de no sumar abonos mensuales fijos cuando hoy me arreglo con WhatsApp Business gratis y respondo apenas salgo de una visita. Aunque Gs. 150.000 no es una locura, prefiero pagar por resultados o cierres antes que asumir otro costo fijo todos los meses." (P012) · "Como agente independiente ya me arreglo con WhatsApp Business gratis y respuestas rápidas; sumar Gs. 150.000 fijos todos los meses por hasta 60.000 respuestas que jamás voy a usar me pesa más que responder yo mismo." (P034) |

### Why they buy

| reason | buyers | in their words |
| --- | ---: | --- |
| need | 4 | "Invierto en Meta Ads e InfoCasas y pierdo plata cada vez que una consulta cae a las 22:00 o un domingo y recién le contesto al día siguiente. Como no me obliga a cambiar mi CRM, tiene alta Gs. 0 con 14 días de prueba y sale Gs. 150.000 al mes, lo pruebo y me suscribo para no dejar leads fríos." (P002) · "Pierdo demasiadas consultas de Meta Ads e InfoCasas a la noche y los fines de semana, y cada lead sin respuesta rápida es plata de pauta tirada a la basura. Con alta a Gs. 0, 14 días de prueba gratis y sin tener que cambiar mi CRM actual, Gs. 150.000 al mes me cierra para probarlo ya." (P004) |

### What would flip a no

- Poder probar los 14 días con un número de prueba o ver cómo garantizan que el bot solo responde con mi planilla exacta sin inventar precios ni afectar mi WhatsApp Business en el celular.
- Que me aseguren que mantengo mi WhatsApp Business funcionando en el celular sin perder historial y poder probar en vivo cómo maneja precios en dólares/guaraníes, expensas y garantías antes de tocar mi número principal.
- Ver en una demo real con mis propios avisos que responde natural como un asesor humano y que toma fichas y precios directo desde mi CRM (Tokko, Wasi, 2clics o KiteProp) sin cargar nada dos veces.
- Probarlo en vivo hablando con un número de demo que responda con voseo natural sobre propiedades reales en dólares y guaraníes, y ver por escrito un desglose claro de que los mensajes de Meta no generan cobros sorpresa.
- Que me aclaren y demuestren que no pierdo mi WhatsApp Business del celular al conectarlo, o poder probarlo con un número aparte sin tocar mi línea principal.
- Ver una demo real en español paraguayo donde no suene robótico y confirmar que se sincroniza automático con mi CRM inmobiliario sin cargar propiedades dos veces.
- Que me confirmen que mantengo mi WhatsApp Business funcionando en el celular y que se conecta directo con mi CRM (Tokko, Wasi, 2clics o KiteProp) sin doble carga.
- Probarlo primero con un número de respaldo y ver en vivo que el bot nunca inventa montos ni expensas y que el asesor puede retomar la charla desde el mismo WhatsApp de la inmobiliaria sin confundir al cliente.
- Que se conecte automático con mi CRM inmobiliario para leer precios, disponibilidad y datos de cada propiedad sin cargar nada dos veces, manteniendo mi operativa normal en el celular.
- Que me asegure con hechos que recupera leads que hoy pierdo mientras manejo o estoy en visitas —con un abono más chico de entrada, alrededor de Gs. 90.000/mes, o viendo primero en una demo real que agenda visitas sin sonar robótico.
- Que me muestren con otro colega de Asunción que realmente agenda más visitas calificadas sin sonar robótico y sin complicar el WhatsApp que ya usan mis asesores.
- Ver en una demo cómo se integra sin cortar el flujo de trabajo de mis asesores y comprobar que realmente me da trazabilidad de cada lead que entra por InfoCasas o Meta Ads sin costo oculto de Meta.
- Ver primero una demo real atendiendo en voseo paraguayo sin parecer bot y que me aseguren que no pierdo mi WhatsApp Business en el celular o poder probarlo con un número secundario antes de tocar el principal.
- Probar primero con un número secundario de prueba o ver en vivo con un colega de otra inmobiliaria que no se pierde la app de WhatsApp Business y que las respuestas salen exactas de mi planilla o CRM.
- Ver una integración directa que lea mis propiedades desde Tokko, Wasi, 2clics o KiteProp sin cargar nada dos veces, y el detalle transparente por escrito de qué cubre la API de Meta dentro del abono.

50 buyers gave all four price answers.

## Estrategia de Precios

Basado en las **50 respuestas Van Westendorp** del panel de compradores ([pricing-curve.md](pricing-curve.md)), la referencia competitiva de [competitors.md](competitors.md) y el costo directo de IA conocido (**~US$5/mes por tenant** para hasta 60.000 respuestas).

---

### 1. Curva de sensibilidad de precios (50 compradores simulados, 0 descartados)

| Punto | Valor (Gs./mes) | Significado |
| --- | ---: | --- |
| **PMC** (límite inferior) | **Gs. 118.813** | Por debajo de esto, demasiados piensan que es demasiado barato para ser bueno. |
| **OPP** (precio óptimo) | **Gs. 150.816** | Mínima resistencia (misma proporción dice "muy barato" y "muy caro"). |
| **IPP** (precio de indiferencia) | **Gs. 249.275** | Misma proporción lo llama "ganga" y "caro". |
| **PME** (límite superior) | **Gs. 551.850** | Por encima de esto, demasiados no compran. |

- **Rango aceptable:** **Gs. 118.813 a Gs. 551.850 / mes**.
- **Medianas del panel:** muy barato `Gs. 80.000` · ganga `Gs. 150.000` · empieza a ser caro `Gs. 450.000` · demasiado caro `Gs. 800.000`.
- **Dónde cae el precio actual (`Gs. 150.000/mes`):** **Dentro** del rango aceptable y prácticamente clavado en el **OPP (`Gs. 150.816`)**, percibido como una **ganga**.

#### Contraste con competidores y estructura de costos
- **Competencia directa e indirecta:** `CRM RS` cobra **Gs. 150.000/mes** (sin bot IA); `2clics` cobra **US$35,99–54,99/mes** (~Gs. 280.000–430.000/mes); `Labia Bot` y `Whaticket` arrancan en **US$49/mes** (~Gs. 380.000/mes); `Hola ChatPro` (QR) cobra **US$89–149/mes**; `Kommo` Advanced cobra **US$35/usuario/mes** con pago mínimo de 6 meses.
- **Estado de economía unitaria (`/founder-cfo` pendiente):** Todavía no se ejecutó `/founder-cfo` para este pivote inmobiliario (solo se conoce el costo directo de IA de **~US$5/mes** ≈ Gs. 38.000–40.000/mes para 60.000 respuestas; faltan modelar cargos de Meta Cloud API por conversación, horas de onboarding/soporte y CAC). A **Gs. 150.000/mes**, el margen bruto antes de Meta y soporte es de apenas ~Gs. 110.000/mes (~US$14), muy sensible si hay soporte humano; a **Gs. 250.000–350.000/mes** (cerca del IPP **Gs. 249.275** y aún debajo de `Labia Bot`/`Whaticket`), el margen se más que duplica.

---

### 2. El precio recomendado y la escalera (Good / Better / Best)

En lugar de un único plan de Gs. 150.000/mes para todo el mercado, el panel mostró dos realidades distintas: los **agentes independientes** cuidan cada gasto fijo frente a WhatsApp Business gratis, mientras los **dueños de inmobiliarias y brokers (3–10 asesores)** tienen medianas más altas (`barato` en Gs. 250.000–300.000) y buscan trazabilidad sin perder su app del celular.

| Nivel | Precio recomendado | Para quién | Qué incluye (razón para subir de escalón) |
| --- | ---: | --- | --- |
| **Good · Independiente** | **Gs. 150.000 / mes** | Corredor independiente con pauta en Meta Ads / InfoCasas | 1 línea WhatsApp en **API oficial Meta con Coexistencia** (no perdés tu app del celular), bot IA 24/7 en español paraguayo (hasta 10.000–15.000 respuestas/mes cubiertas), 1 base de conocimiento simple (planilla/ficha) y calificación + resumen al mismo chat. |
| **Better · Inmobiliaria (Recomendado)** | **Gs. 250.000 / mes** | Inmobiliaria chica/mediana (2–5 asesores) | Todo lo anterior + **hasta 60.000 respuestas/mes**, **derivación inteligente a 3–5 asesores**, **bandeja/pipeline simple compartido** para que el dueño no pierda leads en celulares personales y actualización automática de planilla/catálogo. |
| **Best · Broker / Desarrolladora** | **Gs. 450.000 / mes** | Brokers con 6–10+ asesores o desarrolladoras | Todo lo anterior + **hasta 10 asesores**, seguimiento automático (*follow-up*) a leads fríos, integración/lectura con portales o CRM (`InfoCasas`, `Tokko`, `2clics`, `KiteProp`) y soporte prioritario local en Gran Asunción. |

*Por qué funciona esta escalera:*
- **Gs. 150.000/mes** ancla la entrada exactamente en el **OPP** (`Gs. 150.816`) para captar corredores sin fricción.
- **Gs. 250.000/mes** ancla el plan principal de inmobiliarias exactamente en el **IPP** (`Gs. 249.275`), manteniendo ventaja de precio frente a `Labia Bot` y `Whaticket` (US$49/mes ≈ Gs. 380.000) pero con más del doble de margen neto que el plan de Gs. 150.000.
- **Gs. 450.000/mes** queda por debajo del **PME** (`Gs. 551.850`) y sigue costando una fracción de `Kommo` para un equipo de 6–10 corredores.

---

### 3. Oferta de lanzamiento (sin entrenar al mercado a esperar descuentos)

- **Condición de lanzamiento (primeros 10 clientes piloto en Gran Asunción o por 30 días):**
  - **Alta Gs. 0** (bonificación del setup asistido de Meta Coexistence + carga inicial de fichas, en lugar de cobrar implementación inicial aparte).
  - **14 días de prueba** sobre su número actual en modo Coexistencia (o número secundario de respaldo si prefieren probar antes).
  - **Garantía de SLA:** si en los primeros 30 días pagos el bot no responde 24/7 en menos de 10 segundos o no califica leads según lo acordado, no se cobra ese mes.
- **Por qué no regalar el abono mensual:** Bajar el abono debajo de `PMC` (`Gs. 118.813`) dispara desconfianza (`too_cheap`). Es mejor bonificar el **setup inicial** con fecha límite clara y mantener intacto el abono mensual pleno.

---

### 4. Qué testear con compradores reales (Gran Asunción)

Los datos de 50 compradores simulados sirven para elegir qué precios testear, no son prueba real de conversión. Testear **dos precios dentro del rango** en llamadas/WhatsApp o dos landing pages con inmobiliarias reales:

1. **Test A (Entrada en OPP):** **Gs. 150.000 / mes** (plan Independiente) vs. **Gs. 250.000 / mes** (plan Inmobiliaria) con **Coexistencia Meta (no perdés tu WhatsApp del celular)** explícita desde el primer párrafo.
2. **Test B (Ancla en IPP para agencias):** Proponer directo el plan **Inmobiliaria a Gs. 250.000 / mes** (con alta Gs. 0 y 14 días de prueba) a 10 dueños/brokers de Gran Asunción que ya corren Meta Ads, midiendo tasa de activación de prueba y conversión a pago en el día 15.

---

### 5. Objeciones textuales de precio del panel (para responder en oferta y marketing)

1. **`P012` (Agente independiente):** *"Como trabajo independiente y ya pago pauta en Meta Ads, trato de no sumar abonos mensuales fijos cuando hoy me arreglo con WhatsApp Business gratis y respondo apenas salgo de una visita. Aunque Gs. 150.000 no es una locura, prefiero pagar por resultados o cierres antes que asumir otro costo fijo todos los meses."*
2. **`P034` (Agente independiente):** *"Como agente independiente ya me arreglo con WhatsApp Business gratis y respuestas rápidas; sumar Gs. 150.000 fijos todos los meses por hasta 60.000 respuestas que jamás voy a usar me pesa más que responder yo mismo."*
3. **`P003` (Agente independiente):** *"Además, ya invierto en pauta de Meta Ads y prefiero evitar otro abono fijo de Gs. 150.000/mes mientras pueda contestar con respuestas rápidas gratis."*

*Lectura clave para marketing:* El comprador independiente siente que **"60.000 respuestas/mes" es algo que nunca va a usar** y compara contra **Gs. 0**; en cambio, **destacar que con 1 solo alquiler o venta recuperada fuera de horario se paga todo el año del servicio** (y no prometer un techo técnico absurdo como 60.000 mensajes al corredor chico) elimina esa fricción.

## La Oferta

Basado en [idea.md](idea.md), [board.md](board.md), [results.md](panel/results.md) (50 compradores v1) y [cfo.md](cfo.md) (economía unitaria a `Gs. 250.000/mes = US$39,56/mes`).

---

### 1. Lista de problemas del comprador (en sus propias palabras)

#### Antes de comprar (dudas, miedo al riesgo, esfuerzo percibido)
1. *"Si conecto mi número a la API oficial de Meta, ¿pierdo mi WhatsApp Business del celular y mis chats?"* (`P003`, `P007`)
2. *"Ese número está impreso en todos mis carteles de obra, InfoCasas y Meta Ads; si se bloquea o falla, me quedo sin ventas."* (`P001`, `P011`)
3. *"Un bot robótico va a espantar a mis clientes que buscan comprar o alquilar un departamento de alto valor."* (`P004`, `P008`)
4. *"Gs. 150.000/mes suena muy barato, seguro después me caen cobros ocultos por mensajes de Meta."* (`P021`)
5. *"Ya uso Tokko / 2clics / Wasi / KiteProp y no quiero cargar todas mis propiedades dos veces."* (`P003`, `P005`)
6. *"Hoy me arreglo con WhatsApp Business gratis; no quiero pagar un setup millonario ni atarme a contratos semestrales como Kommo."* (`chatPro` Gs. 4,5M–38M setup; `Kommo` 6 meses adelantados)

#### Durante la implementación y el uso diario
7. *"Cuando cambia el precio, las expensas o se alquila un departamento, ¿cómo hago para que el bot no pase vergüenza ofreciendo algo que ya salió?"* (`P019`)
8. *"Si el bot deriva al asesor y el asesor le escribe desde su celular personal, el cliente se confunde y yo pierdo trazabilidad."* (`P031`, `P047`)
9. *"Cuando estoy en una visita o manejando por Asunción no puedo contestar en 5 minutos y el lead de Meta Ads se enfría."* (`P001`, `P002`)
10. *"Me llegan muchos curiosos de Meta Ads e InfoCasas que no tienen garantía ni presupuesto real y saturan a mis vendedores."*
11. *"No sé configurar Meta Business Manager ni verificar webhooks; no tengo tiempo técnico."*
12. *"Mis propiedades tienen precios en USD y PYG, expensas, cocheras y reglas de mascotas; un bot genérico se confunde."*

#### Después de comprar (retención, soporte y resultado)
13. *"Si el bot inventa una expensa o un requisito que no existe, el cliente me reclama a mí."*
14. *"Si algo se traba un viernes a la noche, ¿quién me responde? En Meta o Kommo no atiende nadie."* (Queja #1 en Trustpilot Meta `1.4/5` y Kommo `2.5–3.0/5`)
15. *"Si tengo 4 o 5 corredores, no quiero que me cobren US$35 por usuario cada mes."*
16. *"¿Y si pago el mes y el bot no me recupera ni una consulta?"*

---

### 2. Soluciones filtradas y apiladas (Alto Valor / Bajo Costo)

Cada componente se filtró contra la estructura de costos de [numbers.json](numbers.json) (contribución base **US$20,92/mes** a **Gs. 250.000/mes**, costo IA **US$5,00/mes**):

| Elemento del Stack | Problema que mata | Valor percibido (1–5) | Costo para Puntocode (1–5) | Costo real estimado |
| --- | --- | :---: | :---: | --- |
| **Core: Sistema "Cero Leads Perdidos"** (Bot IA 24/7 en <10 s + calificación + derivación, tarifa plana hasta 5 asesores) | #9, #10, #12, #15 | **5** | **1** | US$5,00/mes IA |
| **Meta Coexistence ("Mantenés tu WhatsApp Business del celular")** | #1, #2, #8 | **5** | **1** | US$0 extra (ya soportado en WABA Puntocode) |
| **Bono 1 · Alta Llave en Mano Gs. 0 en 48 h + carga de hasta 30 propiedades** | #6, #11 | **5** | **2** | ~2,5 h (US$30 inicial = US$3/mes en 10 meses) |
| **Bono 2 · Demo en vivo con tus propios avisos antes de conectar tu número + 14 días gratis** | #2, #3, #13 | **5** | **1** | ~US$1 en tokens de prueba |
| **Bono 3 · Planilla compartida de actualización instantánea (sin cambiar tu CRM)** | #5, #7 | **4** | **1** | US$0 (Google Sheets / ficha simple) |
| **Transparencia Meta: 72 h CTWA + 1.000 msg/mes gratis directo en tarjeta del cliente** | #4 | **4** | **1** | Ahorra US$2,26/mes a Puntocode |
| **Garantía de SLA 30 días (no pagás el mes si no responde <10 s o inventa un monto)** | #13, #16 | **5** | **1** | ~US$2,00–3,96/mes asumiendo tasa de reclamo de 5%–10% |
| **Soporte humano local en Gran Asunción** | #14 | **4** | **2** | US$3,00/mes (~15 min/mes) |

#### Resumen del paquete apilado
- **Nombre de la oferta:** **Sistema "Cero Leads Perdidos" · Inmobiliarias Gran Asunción**
- **Promesa central (Core):** Dejá de perder consultas de Meta Ads, Instagram, InfoCasas y Clasipar fuera de horario — **sin cambiar tu CRM ni perder tu WhatsApp del celular**. Respuesta en `< 10 s` en español paraguayo (*voseo*), calificación completa y entrega del lead listo al asesor.
- **Precio:** **Gs. 250.000/mes (+ IVA)** por inmobiliaria (hasta 5 asesores, sin cobrar por asiento).
- **Urgencia / escasez real (sin trucos falsos):** Cupo de **5 altas asistidas por mes** en Gran Asunción con **Alta Gs. 0 bonificada**, porque cada implementación llave en mano en 48 h consume ~2,5 horas de operador.

---

### 3. Ecuación de valor (Antes vs. Después, 1–10)

| Dimensión | Pitch v1 (`Gs. 150k`, sin Coexistence) | Oferta v2 (`Gs. 250k`, Coexistence + Stack) | Qué elemento movió el puntaje |
| --- | :---: | :---: | --- |
| **Resultado soñado (Dream Outcome)** | 6/10 | **9/10** | De "bot con respuestas" a **"Cero leads perdidos en Meta Ads e InfoCasas + visitas calificadas"**. |
| **Probabilidad percibida (Likelihood)** | 3/10 | **8/10** | **Demo previa con sus propios avisos** + **Meta Coexistence** + **Garantía SLA 30 días**. |
| **Tiempo al resultado (Time Delay)** | 5/10 | **9/10** | **Operativo en 48 horas** llave en mano con carga inicial de hasta 30 propiedades. |
| **Esfuerzo y sacrificio (Effort & Sacrifice)** | 4/10 | **8/10** | **No pierde la app del celular**, **no cambia de CRM**, y actualiza precios en una planilla simple. |

---

### 4. Re-testeo en el panel de compradores (20 tarjetas, misma Seed `42`)

Se guardó el pitch anterior en [pitch-v1.md](pitch-v1.md), se actualizó [pitch.md](pitch.md) y se volvió a evaluar exactamente a los primeros **20 compradores (`P001`–`P020`)** de la misma semilla `42` en [panel-v2/results.md](panel-v2/results.md):

| Métrica | Pitch v1 (`Gs. 150.000/mes`) | Oferta v2 (`Gs. 250.000/mes + IVA`) | Cambio |
| --- | ---: | ---: | ---: |
| **Tasa de compra (`P001`–`P020`)** | **10%** (2 compran · 18 pasan) | **35%** (7 compran · 13 pasan) | **+25 p.p. (3,5x)** aun subiendo el precio +67% |
| `Urgido por leads perdidos` | 50% (2/4) | **100%** (4/4) | +50 p.p. |
| `Cauteloso con su número` | 0% (0/4) | **50%** (2/4) | +50 p.p. (destrabado por **Meta Coexistence**) |
| `Broker con 3-10 asesores` | 0% (0/6) | **33%** (2/6) | +33 p.p. |
| `Sensible al precio` | 0% (0/3) | **33%** (1/3) | +33 p.p. |

#### Qué objeciones bajaron y qué sigue frenando al otro 65%
- **Lo que se destrabó:** El miedo a perder el WhatsApp Business del celular y los costos ocultos de Meta cayeron drásticamente; varios compradores destacaron explícitamente que **probar con sus propios avisos antes de conectar el número principal** + **Meta Coexistence** les sacó el miedo inicial (`P001`, `P006`, `P007`).
- **Las 2 brechas que siguen frenando a quienes pasaron:**
  1. **Planilla aparte vs. CRM (`convenience` — 4 rechazos):** Quienes ya cargan todo en `Tokko`, `2clics`, `Wasi` o `KiteProp` (`P003`, `P005`) rechazan mantener una planilla paralela; piden lectura por feed XML/API del CRM o portal en la versión Pro.
  2. **Falta de caso real en Asunción (`trust` — 7 rechazos):** Quieren ver una conversación real de otra inmobiliaria de Gran Asunción o un video/número de prueba en vivo antes de conectar su línea de carteles (`P004`, `P011`).

*(Límite honesto: son compradores simulados — usar el salto de `10% → 35%` como señal direccional de que Meta Coexistence + demo previa + Gs. 250.000 supera ampliamente al pitch v1, y validarlo ahora con 5–10 inmobiliarias reales de Gran Asunción.)*

## Finanzas y Economía Unitaria

> **Nota del CFO**
> - **El margen (Gs. 250.000 vs. Gs. 150.000):** A **Gs. 250.000/mes (`US$39,56`)**, cada cliente deja **US$20,92 de contribución (53%)** y el margen neto al plan de 28 clientes es **47%**. A **Gs. 150.000/mes (`US$23,73`)**, cada cliente deja apenas **US$5,09 (21%)**, el margen al plan cae a **12%** y **el Año 1 termina en pérdida (-US$286 después del startup)** sin recuperar la inversión inicial en 12 meses.
> - **La línea crítica a vigilar:** El **precio por cliente** y el **costo de Meta Cloud API fuera de Click-to-WhatsApp**. En el escenario `Gs. 150.000`, si los costos variables suben apenas **+15%** (p. ej. más mensajes de servicio de Meta o 15 minutos extra de soporte), el punto de equilibrio salta de **12 a 27 clientes** y el Año 1 pierde **-US$717** tras startup. A `Gs. 250.000`, el mismo shock de +15% mantiene un margen de **40%** y payback en el **Mes 7**.
> - **Caja necesaria antes de autofinanciarse:** **US$407** en el plan de `Gs. 250.000` (payback en **Mes 7**) vs. **US$552** en el de `Gs. 150.000` (sin payback en el Año 1).
> - **Tres formas concretas de mejorar el margen:**
>   1. **Vender el plan base a Gs. 250.000/mes (`US$39,56`) y dejar Gs. 150.000 solo con alcance acotado:** sube la contribución de **US$5,09 a US$20,92** (+US$15,83/cliente-mes) y baja el equilibrio de **12 a 3 clientes**.
>   2. **Conectar los cargos de Meta Cloud API a la tarjeta del Meta Business del cliente:** elimina **US$2,26/mes** de costo variable promedio (y elimina el riesgo de quiebre por picos fuera de CTWA), subiendo la contribución a **US$23,18 (59%)** y el margen al plan a **53%**.
>   3. **Estandarizar el onboarding a 1 hora y cobrar por transferencia SIPAP (0% comisión):** ahorra **US$3,18/mes** amortizados, llevando la contribución a **US$24,10 (61%)** y la ganancia operativa Año 1 de **US$2.502 a US$3.342**.
> - **Condiciones del Directorio (`founder/board.md`):** Se cumple la condición de modelar IA + Meta + onboarding/soporte + CAC antes de escalar. Queda demostrado que **Gs. 150.000/mes "todo incluido" no soporta onboarding y soporte humano intenso**, mientras **Gs. 250.000/mes** sí es financieramente sano.
> - *Aviso:* Los ingresos están expresados antes de impuestos (en Paraguay corresponde sumar IVA 10% al facturar localmente). Este análisis no constituye asesoramiento contable, fiscal ni legal; un contador debe validar estructura societaria, facturación e impuestos antes de operar.

---

### 1. Comparativa directa: Gs. 150.000/mes vs. Gs. 250.000/mes (por `client-month`)

*Conversión de referencia BCP: `Gs. 6.320 / USD`. Fuentes detalladas en [cfo-sources.md](cfo-sources.md).*

| Concepto | Gs. 150.000 (`US$23,73`) | Gs. 250.000 (`US$39,56`) |
| --- | ---: | ---: |
| **Precio mensual antes de IVA** | **US$23,73** | **US$39,56** |
| Costo directo de IA (OpenRouter, hasta 60k resp./mes) | -US$5,00 | -US$5,00 |
| Meta Cloud API (estimación 200 msg servicio sobre 1.000 gratis) | -US$2,26 | -US$2,26 |
| Soporte humano continuo (~15 min/mes) | -US$3,00 | -US$3,00 |
| Comisión pasarela de cobro (~3,5%)* | -US$1,38 | -US$1,38 |
| Onboarding humano amortizado (2,5 h = US$30 en 10 meses) | -US$3,00 | -US$3,00 |
| CAC amortizado (US$40 en 10 meses) | -US$4,00 | -US$4,00 |
| **Costo variable total por cliente-mes** | **-US$18,64** | **-US$18,64** |
| **Contribución por cliente-mes** | **US$5,09 (21%)** | **US$20,92 (53%)** |
| **Equilibrio operativo (fijos US$60/mes)** | **12 clientes** | **3 clientes** |
| **Margen neto al plan (28 clientes)** | **12%** | **47%** |
| **Resultado Año 1 operativo** | **+US$64** | **+US$2.502** |
| **Resultado Año 1 tras startup (US$350)** | **-US$286 (Pérdida)** | **+US$2.152** |
| **Mes de payback del startup** | **No recupera en Año 1** | **Mes 7** |
| **Caja máxima necesaria** | **US$552** | **US$407** |

*\*Nota: en el modelo base de `numbers.json` se aplica la comisión de US$1,38; si a Gs. 150.000 la comisión fuera exactamente 3,5% (US$0,83), la contribución subiría apenas a US$5,64 y el Año 1 seguiría por debajo del payback.*

---

### 2. Año 1 mes a mes (Plan base: Gs. 250.000/mes = US$39,56)

Fijos mensuales: **US$60/mes** (VPS/DB/Backups `US$35` + Dominio/monitoreo `US$25`; sin sueldo fijo del fundador en Año 1). Startup: **US$350**. Capacidad estimada: **60 clientes activos** por operador.

| Mes | Clientes activos | Ingresos (USD) | Costo variable | Fijos | Resultado mensual | Acumulado (tras -US$350) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | US$40 | US$19 | US$60 | -US$39 | -US$389 |
| 2 | 2 | US$79 | US$37 | US$60 | -US$18 | -US$407 |
| 3 | 4 | US$158 | US$75 | US$60 | +US$24 | -US$384 |
| 4 | 6 | US$237 | US$112 | US$60 | +US$66 | -US$318 |
| 5 | 8 | US$316 | US$149 | US$60 | +US$107 | -US$211 |
| 6 | 10 | US$396 | US$186 | US$60 | +US$149 | -US$61 |
| **7** | **13** | **US$514** | **US$242** | **US$60** | **+US$212** | **+US$150 (Payback)** |
| 8 | 16 | US$633 | US$298 | US$60 | +US$275 | +US$425 |
| 9 | 19 | US$752 | US$354 | US$60 | +US$337 | +US$763 |
| 10 | 22 | US$870 | US$410 | US$60 | +US$400 | +US$1.163 |
| 11 | 25 | US$989 | US$466 | US$60 | +US$463 | +US$1.626 |
| 12 | 28 | US$1.108 | US$522 | US$60 | +US$526 | +US$2.152 |

---

### 3. Análisis de sensibilidad (What-if)

| Escenario | Margen al plan (28 clientes) | Clientes para equilibrio | Ganancia operativa Año 1 |
| --- | ---: | ---: | ---: |
| **Base Gs. 250.000 (`US$39,56`)** | **47%** | **3** | **+US$2.502** |
| Gs. 250k · Precio -10% (`US$35,60`) | 42% | 4 | +US$1.892 |
| Gs. 250k · Volumen -20% (22 clientes mes 12) | 46% | 3 | +US$1.857 |
| Gs. 250k · Costos variables +15% (`US$21,44`) | 40% | 4 | +US$2.071 |
| **Base Gs. 150.000 (`US$23,73`)** | **12%** | **12** | **+US$64** *(bandera roja: no recupera startup)* |
| Gs. 150k · Volumen -20% | 10% | 12 | -US$93 *(pérdida)* |
| Gs. 150k · Costos variables +15% (`US$21,44`) | 1% | 27 | -US$367 *(pérdida)* |

---

### 4. Banderas rojas detectadas

1. **Gs. 150.000/mes "todo incluido" no recupera el startup en Año 1 (`-US$286`)** cuando se contabilizan onboarding, soporte y CAC reales. Solo sirve como puerta de entrada si el onboarding es casi autoservicio (≤ 30 min) y sin cargos de Meta absorbidos por Puntocode.
2. **Riesgo oculto de Meta Cloud API ("hasta 60.000 respuestas/mes"):** Desde octubre de 2026, Meta cobra **US$0,0113 por mensaje de servicio** en Paraguay a partir del mensaje **1.001/mes** fuera de la ventana gratuita de 72 h de anuncios Click-to-WhatsApp. Si un cliente de InfoCasas/portales dispara 5.000 respuestas de servicio fuera de CTWA, Meta facturaría **US$45,20** — más que todo el abono de Gs. 150.000 o Gs. 250.000. **Regla obligatoria:** los cargos de Meta por encima del cupo gratuito deben ir vinculados a la tarjeta del cliente en Meta Business (o topar mensajes de servicio fuera de CTWA).
3. **Sueldo del fundador no incluido en fijos:** Si a partir del Mes 6–12 el operador/fundador se asigna un retiro de, por ejemplo, **US$500/mes**, el punto de equilibrio a Gs. 250.000 sube de **3 a 27 clientes activos**.

## Plan de Marketing

Basado en la evidencia del panel v1 ([results.md](panel/results.md)), el re-testeo v2 ([panel-v2/results.md](panel-v2/results.md)), el mapa competitivo ([competitors.md](competitors.md)), la oferta ([offer.md](offer.md)), precios ([pricing.md](pricing.md)) y el modelo financiero ([cfo.md](cfo.md)).

---

### 1. Posicionamiento (3 opciones y recomendación)

#### Opción A (Recomendada — ataque directo a pérdida de pauta + miedo al bloqueo)
> **Para** inmobiliarias y corredores de Gran Asunción que invierten en Meta Ads, Instagram e InfoCasas pero pierden consultas de noche y fines de semana, **Puntocode** es el **asistente de WhatsApp con IA sobre la API oficial de Meta (Coexistence)** que **responde en < 10 segundos en español paraguayo, califica al interesado y entrega el lead al asesor sin que pierdas tu WhatsApp del celular ni cambies tu CRM**, **a diferencia de** los bots por QR que arriesgan tu número (`Hola ChatPro`, `Whaticket` QR) o los CRMs que cobran por usuario y exigen migrar todo (`Kommo`, `chatPro`).

- **Por qué gana esta opción:** Ataca exactamente los segmentos de mayor conversión en el re-testeo v2 (`Urgido por leads perdidos`: **100%**; `Agente independiente con pauta`: **67%**; `Cauteloso con su número`: **50%**) y neutraliza el miedo #1 (`trust`: perder la app del celular).

#### Opción B (Enfoque en Brokers con equipo 3–10 asesores)
> **Para** brokers inmobiliarios de Gran Asunción con 3 a 10 corredores que atienden desde sus celulares personales, **Puntocode** es el **recepcionista IA por WhatsApp oficial** que **filtra curiosos 24/7 y entrega leads calificados con tarifa plana por inmobiliaria**, **a diferencia de** `Kommo` (US$35/usuario con pago semestral) o las respuestas manuales donde los chats se pierden fuera de horario.

#### Opción C (Enfoque en retorno de pauta Meta Ads)
> **Para** corredores que tiran presupuesto de Meta Ads cuando no contestan en 5 minutos, **Puntocode** es el **sistema llave en mano en 48 horas** que **recupera las consultas nocturnas y de domingo directo en tu WhatsApp Business de siempre**, **a diferencia de** agencias a medida caras (`Cercai`, `Unify360`) o la app gratuita de WhatsApp Business que no atiende ni califica sola.

---

### 2. Canales elegidos (y qué NO hacer todavía)

| Canal | Por qué encaja con este comprador | Costo estimado | Cómo medimos si funcionó |
| --- | --- | --- | --- |
| **1. Prospección directa por WhatsApp / IG (Outbound)** | Los dueños y corredores publican su WhatsApp en anuncios de Meta Ads (Biblioteca de Anuncios), InfoCasas y Clasipar. Sabemos con 100% de certeza que ya pagan por leads. | **US$0** (tiempo del fundador: ~1 h/día) | ≥ 20% de respuesta y ≥ 3 demos en vivo por cada 30 mensajes enviados. |
| **2. Meta Ads *Click-to-WhatsApp* (Gran Asunción)** | El propio anuncio muestra la promesa: al hacer clic, el corredor chatea **directo con el bot demo de Puntocode** y vive la experiencia en 10 segundos. | **US$200/mes** (del presupuesto startup en `numbers.json`) | Costo por conversación iniciada ≤ US$2,50 y ≥ 10 pruebas/demos agendadas con US$200. |
| **3. Alianzas con *traffickers* y agencias de Meta Ads inmobiliarias** | Las agencias de pauta en Asunción sufren cuando su cliente inmobiliario no responde los leads y les culpa de que "la campaña no funciona". | **US$0** (comisión o bono por referido tras mes 1 pago) | 1–2 agencias aliadas derivando sus clientes con pauta activa. |

**Qué NO hacemos en estos 30 días:**
- **Google Search / SEO:** Lento y caro para llenar un cupo inicial de 5 altas asistidas/mes.
- **Ferias o eventos presenciales:** Desvía foco antes de tener 3 casos locales documentados en Gran Asunción.

---

### 3. Los 10 Hooks (cada uno responde una objeción o razón del panel)

1. **Video / Reel (3 s) — Dolor fuera de horario (`P002`, `P006`):** *"Son las 10 de la noche, te escribieron por un depto de InfoCasas… y recién les contestás mañana a las 9. Ese cliente ya visitó con otra inmobiliaria."*
2. **Anuncio Meta Ads — Meta Coexistence (`P003`, `P007`):** *"¿Querés un bot con IA 24/7 sin perder tu WhatsApp Business del celular ni cambiar tu número de los carteles?"*
3. **Anuncio Meta Ads — Anti-QR (`competitors.md`):** *"Dejá de arriesgar el número de tu inmobiliaria con bots por código QR. Conectate a la API oficial de Meta en 48 horas."*
4. **Mensaje WhatsApp Outbound — Pauta tirada (`P004`, `P021`):** *"Vi tu anuncio de [propiedad/zona] en Instagram. ¿Cuántas consultas de las 21:00 o del domingo se te enfrían antes de poder responder?"*
5. **Headline — Sin doble carga (`P005`, `P019`):** *"Actualizás el precio o las expensas en una planilla simple y tu bot responde al instante. Sin cambiar tu CRM actual."*
6. **Video / Reel — Voseo paraguayo (`P008`, `P039`):** *"Probá preguntarle a este bot por expensas, cochera, mascotas y garantía en guaraníes o dólares. Mirá si suena a robot o a asesor de Asunción."*
7. **Anuncio — Tarifa plana vs. por usuario (`Kommo`, `chatPro`):** *"¿Por qué pagar US$35 por cada asesor cuando podés tener IA 24/7 para hasta 5 corredores por Gs. 250.000/mes?"*
8. **Mensaje Outbound — Prueba cero riesgo (`P001`, `P006`):** *"Antes de tocar tu número principal, cargamos 5 avisos tuyos en un número de prueba y lo testeás vos mismo por WhatsApp."*
9. **Post — Transparencia Meta (`P021`):** *"¿Cobros sorpresa de Meta? Los primeros 1.000 mensajes de servicio al mes y las 72 h de tus anuncios Click-to-WhatsApp son gratis."*
10. **Cierre — Garantía SLA (`offer.md`):** *"Si en 30 días no responde en menos de 10 segundos 24/7 o inventa un monto que no está en tu ficha, no pagás ese mes."*

---

### 4. Guiones listos de prospección y anuncios (Gran Asunción)

#### A. Guion 1 · Prospección por WhatsApp a inmobiliaria que corre Meta Ads o publica en InfoCasas
> **Mensaje inicial (corto, sin PDF ni spam):**  
> *"Hola [Nombre], ¿cómo estás? Vi recién tu aviso de [zona/proyecto, ej. depto en Villa Morra] en [Meta Ads / InfoCasas]. Te hago una consulta rápida de colega a colega: cuando te escriben después de las 20:00 o un domingo preguntando precio, expensas o cochera, ¿quién les responde al instante? Armamos un asistente en WhatsApp oficial de Meta (mantenés tu WhatsApp Business del celular intacto) que responde en menos de 10 segundos y te pasa el lead ya calificado. Si querés, cargo 3 propiedades tuyas en un número de prueba hoy y lo probás vos mismo sin compromiso."*

> **Seguimiento a las 48 h (si clavó visto):**  
> *"Hola [Nombre], te paso el link directo de un bot de prueba con propiedades ficticias de Asunción para que veas en 20 segundos cómo responde en español paraguayo sobre expensas, mascotas y fecha de visita: [link wa.me]. Si te sirve, cargamos tus avisos en 48 h con alta Gs. 0."*

> **Respuestas rápidas a las 3 objeciones del panel:**
> - *"¿Pierdo mi WhatsApp Business del celular?"* → *"No. Usamos **Meta Coexistence** (Link to WhatsApp Business): seguís viendo todos tus chats en la app del celular y vos o tus asesores retoman la charla desde el mismo número."*
> - *"Ya uso Tokko / 2clics / Wasi, no quiero cargar todo dos veces"* → *"No tocamos tu CRM. Empezamos con una planilla compartida de tus propiedades activas con pauta (las que más consultas reciben); cambiás un precio ahí y el bot se actualiza al segundo."*
> - *"¿Y los costos ocultos de Meta?"* → *"Las consultas que vienen de tus anuncios Click-to-WhatsApp son gratis en Meta por 72 h, y además tenés 1.000 mensajes de servicio gratis/mes. Si pasás eso fuera de anuncios, va directo a tu tarjeta de Meta al costo oficial sin recargos nuestros."*

#### B. Anuncio 1 · Meta Ads Click-to-WhatsApp (Imagen / Reel corto 20 s)
- **Visual (Reel 20 s):** Pantalla dividida: arriba reloj marcando `22:14` y notificación de Meta Ads sin leer; abajo chat respondiendo en 4 segundos precio en USD/PYG, expensas, cochera y pidiendo horario de visita.
- **Copy principal:**  
  *"¿Pagás Meta Ads o InfoCasas y perdés consultas a la noche o los domingos?* 🏠📲  
  *Conectá tu WhatsApp actual a la API oficial de Meta **sin perder tu app del celular** (Meta Coexistence):*  
  *✅ Responde en < 10 s 24/7 (precio, expensas, ubicación, mascotas, cochera)*  
  *✅ Califica compra/alquiler, zona, presupuesto y fecha de visita*  
  *✅ Sin cambiar tu CRM ni riesgo de bloqueo por QR*  
  *💰 Gs. 250.000/mes (+ IVA) · hasta 5 asesores*  
  *🎁 Cupo lanzamiento (5 inmobiliarias este mes): Alta Gs. 0 en 48 h + 14 días de prueba + Garantía SLA.*  
  *👇 Hacé clic abajo y **probá el bot en vivo ahora mismo**."*
- **Título:** *"Probá el Bot Inmobiliario 24/7 en vivo"* · **CTA:** *Enviar mensaje de WhatsApp*.

---

### 5. Calendario de lanzamiento de 30 días (`L-14` a `L+16`)

*Fecha de referencia: `L-14` = 2 de diciembre de 2026 · Lanzamiento (`L`) = 16 de diciembre de 2026 · Cierre (`L+16`) = 1 de enero de 2027.*  
*Oferta de lanzamiento vigente hasta completar los **5 cupos de alta asistida** del mes o el 31 de diciembre de 2026.*

| Ventana | Canal | Qué sale / acción concreta |
| --- | --- | --- |
| **L-14 a L-10** (2–6 dic) | Outbound WhatsApp | Armar lista de 50 inmobiliarias/corredores de Gran Asunción con pauta activa en Meta Ads Library + InfoCasas. Enviar 10 mensajes/día con **Guion 1** y link a bot demo. |
| **L-9 a L-5** (7–11 dic) | Outbound + Alianzas | Contactar 5 *traffickers* / agencias de pauta inmobiliaria en Asunción ofreciendo demo para sus clientes. Cerrar 1–2 cuentas piloto tempranas para validar onboarding en 48 h. |
| **L-4 a L-1** (12–15 dic) | Instagram / WhatsApp Estado | Publicar 3 videos *detrás de escena*: (1) cómo funciona Meta Coexistence en un celular real, (2) prueba en vivo preguntando expensas/mascotas, (3) por qué los bots por QR bloquean números. |
| **L (16 dic)** | Meta Ads + Outbound | Encender **Anuncio 1** (*Click-to-WhatsApp* a **US$6,67/día**) apuntando a dueños/corredores en Asunción y Central, anunciando los **5 cupos de Alta Gs. 0 en 48 h**. |
| **L+1 a L+7** (17–23 dic) | Meta Ads + Seguimiento | Revisar conversaciones con el bot demo cada 48 h, ajustar hooks y hacer seguimiento a quienes probaron el bot pero no agendaron activación. |
| **L+8 a L+16** (24 dic–1 ene) | Meta Ads + Cierre de cupos | Publicar aprendizajes reales de respuestas nocturnas/feriados (Navidad/Año Nuevo, pico de consultas sin atención humana) y cerrar los últimos cupos de diciembre antes del fin de la bonificación de alta. |

**Qué publicar cuando no hay novedades ("behind the scenes"):**
- Capturas reales (con datos ficticios) de una consulta a las 23:15 resuelta en 6 segundos con resumen listo para el asesor.
- Mini-guía: *"3 preguntas que te hacen perder tiempo con curiosos de Meta Ads y cómo las filtra el bot antes de pasarte el chat."*

---

### 6. Presupuesto y métricas semanales

- **Distribución del presupuesto de lanzamiento (`US$200` de `numbers.json`):**
  - **Meta Ads Click-to-WhatsApp (Gran Asunción):** **US$200** (~US$6,67/día durante 30 días o US$10/día durante 20 días desde el 16 dic).
  - **Prospección directa WhatsApp/IG + Alianzas:** **US$0** (1 hora diaria de ejecución).
- **CAC máximo que podés pagar (desde `cfo.md`):**
  - Contribución por cliente-mes a Gs. 250.000: **US$20,92/mes** (o **US$24,92/mes** antes del CAC ya amortizado en `numbers.json`).
  - Con una vida media estimada de **10 meses** (y 1 compra/mes por suscriptor en el panel), el margen de contribución acumulado es **~US$209–249 por cliente**.
  - Para mantener un **payback de CAC ≤ 2–3 meses**, tu **CAC máximo saludable es US$40 a US$60 por inmobiliaria cerrada** (con US$200 de pauta debés cerrar al menos **3 a 5 clientes**).

#### Los 3 números semanales a vigilar
1. **Tasa de respuesta en Outbound + Costo por chat en Meta Ads:** Si la respuesta en outbound cae debajo de **15%** o el costo por conversación en Ads supera **US$3,50**, cambiá el *hook* (pasá del dolor genérico a mostrar Meta Coexistence en video).
2. **Conversión de "Probó el bot demo" → "Activó los 14 días gratis":** Si menos del **25%** de quienes prueban el bot activan la prueba con sus propiedades, el freno está en la fricción de armar la planilla o miedo a conectar su línea (ofrecé carga hecha por Puntocode en 24 h con sus links de InfoCasas).
3. **Conversión de prueba 14 días → Pago mes 1 (Gs. 250.000 + IVA):** Si cae debajo de **50%**, revisá calidad de respuestas reales y adopción de los asesores antes de invertir más en pauta.

## Marca e Identidad

Alineado al posicionamiento de [marketing.md](marketing.md), el mapa competitivo de [competitors.md](competitors.md) y las razones de compra de [results.md](panel-v2/results.md).

---

### 1. Candidatos de nombre (10 opciones en distintos estilos)

| # | Nombre | Estilo | Qué dice / transmite | Cómo suena en voz alta | Cómo se lee en ícono / cartel | Riesgo principal |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Puntocode Inmo** *(Recomendado)* | Marca madre + vertical | Respaldo de ingeniería paraguaya (`puntocode.com.py`) enfocado en inmobiliarias. | Claro, profesional, fácil de dictar. | `PC` / `Puntocode Inmo` legible en avatar de WhatsApp. | Puede sonar técnico si no se acompaña del subtítulo de beneficio. |
| 2 | **RogaIA** | Raíz local (guaraní *róga* = casa) + IA | Cercanía paraguaya + inteligencia artificial inmobiliaria. | Corto, sonoro ("Róga-I-A"). | Muy fuerte en ícono cuadrado. | Puede confundirse con el programa estatal *Che Róga Porã*. |
| 3 | **AlToque Inmo** | Coloquial paraguayo | Velocidad pura ("responde al toque" en < 10 s). | Muy pegadizo y cotidiano en Asunción. | Dinámico en Reels y anuncios. | Existen registros previos de *AlToque* en DINAPI y en el agro/inmobiliario regional. |
| 4 | **CeroFuga** | Basado en beneficio | Cero leads perdidos de Meta Ads e InfoCasas. | Directo, orientado a ROI. | Limpio, minimalista. | Suena más a consultora de ventas que a software. |
| 5 | **Llave24** | Evocativo + 24/7 | Atención inmobiliaria continua todo el día. | Simple, memorable. | Ícono obvio (llave + reloj). | Puede sonar a cerrajería 24 horas en Paraguay. |
| 6 | **CasaLista** | Evocativo | Propiedades y leads listos para visitar. | Amigable, fácil de recordar. | Bueno en web y avatar. | Riesgo de confundirse con un portal de clasificados o constructora. |
| 7 | **Asesor24** | Descriptivo | Un asistente que atiende 24/7 como asesor. | Muy claro para brókeres tradicionales. | Genérico. | Compite mentalmente con portales/agencias, no con software. |
| 8 | **VillaBot** | Lugar / evocativo | Bot cercano con guiño urbano local. | Corto y amigable. | Muy limpio en 32 px. | Suena a bot genérico (como `Labia Bot` o `Whaticket`). |
| 9 | **Kapi** | Inventado / corto | Nombre ágil, moderno, fácil de pronunciar. | Breve, distintivo. | Excelente monograma. | No comunica ni inmobiliaria ni WhatsApp sin explicación. |
| 10 | **Voseo Inmo** | Diferencial cultural | Bot que habla español paraguayo real. | Original. | Claro en texto. | Demasiado estrecho si luego escalan a otros países. |

#### Preselección (Top 3) y verificación pública de colisiones

1. **Puntocode Inmo** *(Recomendado para el lanzamiento)*
   - **Dominio:** Ya operan `puntocode.com.py` en Asunción/Villa Elisa; pueden usar `inmo.puntocode.com.py` o `puntocode.com.py/inmo` sin costo extra, o verificar `puntocodeinmo.com.py` en [NIC.PY](https://www.nic.py/).
   - **Marca (DINAPI):** Consultar en [Joaju DINAPI](https://joaju.dinapi.gov.py/marcas) y [SFE DINAPI](https://sfe.dinapi.gov.py) en **Clase 9** (software), **Clase 35** (gestión de leads/publicidad) y **Clase 42** (SaaS/IA).
   - **Handles:** Usar `@puntocode.py` / `@puntocodeinmo` en Instagram, TikTok y X.
   - **Colisión con competidores:** Cero cercanía con `Labia Bot`, `Whaticket`, `Hola ChatPro`, `chatPro`, `Cercai`, `Unify360`, `Kommo`, `2clics`, `Tokko`, `Wasi`, `KiteProp` o `CRM RS`. (Se descartó `PropIA` porque ya existe `propia.digital`).
2. **RogaIA**
   - **Dominio y marca:** Verificar `rogaia.com.py` en [NIC.PY](https://www.nic.py/) y colisiones fonéticas con *Che Róga Porã* en [Joaju DINAPI](https://joaju.dinapi.gov.py/marcas) (clases 9, 35, 42).
   - **Handles:** Verificar `@rogaia.py` / `@rogaia.inmo`.
3. **AlToque Inmo**
   - **Dominio y marca:** En búsquedas públicas ya aparecen menciones a *AlToque* en DINAPI y en inmobiliarias de la región (Argentina), por lo que requiere revisión previa obligatoria en [Joaju DINAPI](https://joaju.dinapi.gov.py/marcas) antes de imprimir o pautar.

*Nota legal:* Esta verificación refleja solo búsquedas públicas. Un agente de propiedad industrial / abogado de marcas en Paraguay debe confirmar disponibilidad en DINAPI; nada queda protegido hasta completar el registro oficial.

---

### 2. Voz y Promesa

#### Promesa en una línea
> **Tu WhatsApp Business sigue en tu celular como siempre, pero nunca más dejás enfriar una consulta de Meta Ads o InfoCasas fuera de horario.**

#### 3 opciones de Tagline
1. **"Cero leads perdidos, sin soltar tu WhatsApp."** *(Recomendado — resume Coexistence + resultado)*
2. **"Respondé en 10 segundos. Visitá mañana."** *(Enfoque en velocidad de conversión)*
3. **"Tu inmobiliaria abierta 24/7 en el mismo WhatsApp."** *(Cercano para dueños tradicionales)*

#### Voz de marca (3 adjetivos)
1. **Directa (paraguaya, sin humo):**
   - *Hacer:* Hablar de consultas nocturnas, expensas, USD/PYG y visitas agendadas en español claro de Gran Asunción.
   - *No hacer:* Usar jerga corporativa ("sinergia omnicanal", "5.500 neuronas", "hiperautomatización").
2. **Confiable (cero trucos):**
   - *Hacer:* Mostrar en vivo cómo funciona Meta Coexistence, aclarar los 1.000 mensajes gratis de Meta y respaldar con garantía escrita.
   - *No hacer:* Prometer "IA mágica que cierra sola" ni ocultar cargos de Meta.
3. **Práctica (sin fricción):**
   - *Hacer:* Enfatizar "listo en 48 horas", "sin cambiar tu CRM", "en el celular que ya usás".
   - *No hacer:* Pedir al dueño que aprenda flujos complejos o cargue su inventario dos veces.

#### Reescritura Antes / Después (desde `founder/pitch.md`)
- **Antes:** *"Conectamos tu WhatsApp a la API oficial de Meta (sin riesgos de baneo por códigos QR) para responder 24/7 en español paraguayo todas las consultas..."*
- **Después (voz de marca):** *"Seguís usando tu WhatsApp Business en el celular como siempre, pero ahora respondés en menos de 10 segundos a las 10 de la noche o un domingo, sin riesgo de bloqueo y sin cambiar tu CRM."*

---

### 3. Identidad Visual (Brief de diseño)

#### Paleta de colores (3 colores base + contraste WCAG AA)
Diseñada para diferenciarse del verde saturado genérico de WhatsApp y transmitir **solvencia inmobiliaria + tecnología oficial**:

| Rol | Color | Hex | Uso principal | Chequeo de contraste (WCAG AA ≥ 4,5:1) |
| --- | --- | --- | --- | --- |
| **Primario (Autoridad)** | **Azul Pizarra Profundo** | `#0F172A` | Fondos oscuros de anuncios, encabezados, textos principales | Texto `#0F172A` sobre blanco `#FFFFFF` = **17,4:1** (AAA). Texto `#FFFFFF` sobre `#0F172A` = **17,4:1** (AAA). |
| **Acento (Canal / Acción)** | **Esmeralda Oficial** | `#047857` | Botones CTA ("Probar bot en vivo"), badges de "API Oficial Meta", checks | Texto blanco `#FFFFFF` sobre `#047857` = **5,48:1** (**Cumple WCAG AA** para texto normal y botones). *(Para fondos oscuros usar `#34D399` como texto/ícono brillante sobre `#0F172A`: **10,6:1**.)* |
| **Neutro (Claridad)** | **Marfil Técnico** | `#F8FAFC` | Fondo de landing, tarjetas de precios, capturas de chat | Texto `#0F172A` sobre `#F8FAFC` = **16,7:1** (AAA). |

#### Tipografía (100% gratuita y con licencia comercial abierta)
- **Display / Titulares:** **Plus Jakarta Sans** (Google Fonts, licencia *SIL Open Font License*) — geométrica, moderna y muy legible en anuncios de Instagram/Meta Ads.
- **Cuerpo / UI:** **Inter** (Google Fonts, licencia *SIL Open Font License*) — máxima claridad en tablas de precios en Guaraníes (`Gs. 250.000/mes`) y documentos.

#### Brief del Logo
- **Qué debe comunicar:** Precisión técnica + propiedad/llave + respuesta instantánea (ej. monograma geométrico que combine un punto/llave o pin inmobiliario con señal de chat limpia).
- **Dónde debe funcionar sin romperse:** Avatar circular de WhatsApp Business (`192×192 px`), favicon (`32×32 px`), marca de agua en Reels verticales y firma de propuestas PDF.
- **Qué evitar:** Cabezas de robot con antenas, íconos copiados del globo de WhatsApp y degradados neón genéricos de "agencia de IA".
- *(Si querés, puedo generar 2–3 conceptos visuales exploratorios con `image-generator` para usar como referencia antes de vectorizar el logo final.)*

---

### 4. Los primeros 5 puntos de contacto del cliente

1. **Anuncio Meta Ads / Landing de entrada:** Titular grande *"No pierdas más consultas de Meta Ads ni InfoCasas a la noche — sin perder tu WhatsApp del celular"*, botón único **"Probar bot en vivo por WhatsApp"** y transparencia de precio (`Gs. 250.000/mes + IVA`).
2. **Primer mensaje del Bot Demo (experiencia en 10 s):** Saludo breve en español paraguayo (*"¡Hola! Soy el asistente demo de Puntocode Inmo. Preguntame por precio en USD o Gs., expensas, cochera o mascotas de cualquiera de estas 3 propiedades de Asunción..."*).
3. **Confirmación de alta (Día 0 del piloto 48 h):** Mensaje estructurado por WhatsApp con el resumen de los 3 datos clave: *(a) link a su planilla compartida, (b) confirmación de que su WhatsApp Business App sigue activo en el celular vía Coexistence, (c) fecha y hora de prueba en vivo*.
4. **Primer post en Instagram / Estados:** Video corto de 20 segundos grabando un celular real mostrando cómo entra una consulta de domingo a las 21:40, el bot califica zona/presupuesto/visita y la notificación aparece limpia en el mismo WhatsApp Business del corredor.
5. **Respuesta al primer reclamo o falla (ej. bot dio un dato desactualizado):** Reconocer en < 15 minutos por WhatsApp humano, corregir la planilla en vivo delante del cliente, enviar captura de la prueba corregida y recordar la **Garantía SLA** ("si vuelve a pasar o te hace perder el mes, ese mes va sin cargo").

## Operaciones Día 1

Manual operativo para ejecutar el servicio desde el día 1 sin fricciones, alineado a [idea.md](idea.md), [offer.md](offer.md), [numbers.json](numbers.json) y [launch.md](launch.md).

---

### 1. Ciclo diario de operación (de primera hora a cierre)

*Los pasos marcados con **`[CLIENTE]`** son visibles directamente para la inmobiliaria o sus interesados.*

1. **08:00 · Apertura técnica (10 min):** Verificar salud del servidor, logs de webhook de Meta Cloud API, saldo en OpenRouter y errores de la noche.
2. **08:15 · Auditoría nocturna de conversaciones (15 min):** Revisar chats atendidos entre las 20:00 y las 08:00 en los tenants activos; detectar preguntas sin respuesta o cambios de precio/expensas no cargados en la planilla.
3. **09:00–12:00 · Altas 48 h y demos `[CLIENTE]` (60–90 min):** Ejecutar onboarding de nuevos clientes (planilla compartida, pruebas en sandbox, vinculación de **Meta Coexistence**) y demos en vivo.
4. **12:00–18:00 · Soporte reactivo y prospección `[CLIENTE]` (45–60 min):** Responder tickets por WhatsApp en `< 15 min`, actualizar planillas si un cliente pide ayuda y enviar prospección/seguimiento.
5. **18:30 · Cierre y control de facturación (15 min):** Registrar nuevos vencimientos de prueba 14 días, enviar recordatorios de cobro por transferencia SIPAP / factura electrónica e-Kuatia y respaldar estado diario.
6. **20:00–08:00 · Guardia automatizada `[CLIENTE]`:** El bot atiende 24/7 en `< 10 s`, califica y deja el resumen listo para que el asesor retome al día siguiente (o al instante si trabaja de noche).

---

### 2. Proveedores e insumos clave (con precios públicos)

| Insumo / Rol | Proveedor 1 | Proveedor 2 | Costo público / referencia | Plazo y pago | ¿Cambia `numbers.json`? |
| --- | --- | --- | --- | --- | --- |
| **Motor de IA (LLM)** | [OpenRouter](https://openrouter.ai/) | [OpenAI API](https://openai.com/api/pricing/) | **~US$5,00/mes por tenant** (dato del fundador hasta 60k resp./mes) | Inmediato, prepago/tarjeta USD | No (ya modelado en `US$5,00`) |
| **Canal WhatsApp Oficial** | [Meta Cloud API](https://business.whatsapp.com/products/platform-pricing) (WABA Puntocode + Coexistence) | — | Primeros 1.000 msg servicio/mes y 72 h CTWA **US$0**; luego **US$0,0113/msg** en Rest of LatAm ([UseInvent](https://www.useinvent.com/)) | Inmediato; excedente directo en tarjeta del cliente | No (ya modelado `US$2,26` conservador) |
| **Servidor VPS + DB** | [DigitalOcean](https://www.digitalocean.com/pricing/droplets) (4 GiB / 2 vCPU) | [Hetzner Cloud](https://www.hetzner.com/cloud) (CX23 4 GiB) | DigitalOcean **US$24/mes** · Hetzner **€5,49 (~US$6,49)/mes** + IPv4 $0,60 | Inmediato, mensual con tarjeta USD | No (`US$35/mes` fijos en `numbers.json` cubre con margen) |
| **Planilla compartida** | [Google Sheets / Workspace](https://workspace.google.com/) | — | **US$0** (plan gratuito suficiente para MVP) | Inmediato | No |
| **Cobro local (Paraguay)** | Transferencia bancaria **SIPAP** | Pasarela local (Bancard / Pagopar) | SIPAP **US$0** · Pasarela **~3,5% estimado** | Acreditación inmediata / 48 h | No (modelado `US$1,38` conservador) |

---

### 3. Personas y turnos (Mes 1 lento vs. Plan de 28 clientes)

- **Mes 1 (1–4 clientes activos):** Operado 100% por el **Fundador / Operador único** (~1,5–2 h/día entre soporte, altas en 48 h y prospección). Sin nómina fija externa (`US$0` en `fixed_monthly`).
- **A volumen de plan (28 clientes activos):**
  - **Onboarding (4–5 altas/mes × 2,5 h):** ~12,5 h/mes.
  - **Soporte continuo (28 clientes × 15 min/mes):** ~7 h/mes.
  - **Monitoreo y operación diaria:** ~10 h/mes (total ~30 h/mes de soporte/ops, cubierto por 1 operador part-time o el fundador).
- **Referencia salarial local (Paraguay):** El salario mínimo legal vigente desde el 1 de julio de 2026 (Decreto N.º 6.225/2026) es **Gs. 3.044.000/mes** (**Gs. 12.683/hora diurna**; [MTESS](https://www.mtess.gov.py/)). En `numbers.json` se presupuestó el tiempo técnico de onboarding y soporte a **US$12/hora (~Gs. 75.840/hora)** — muy por encima del mínimo legal. *Si se contrata personal en relación de dependencia, un contador debe sumar aportes a IPS, aguinaldo y cargas laborales.*

---

### 4. Rutinas operativas (SOPs de una página)

#### SOP 1 · Apertura diaria (08:00–08:30)
1. Verificar estado de la API de Puntocode y webhook de Meta (enviar mensaje de prueba al bot demo).
2. Revisar saldo de OpenRouter (alerta mínima: mantener ≥ US$20 de respaldo).
3. Auditar las conversaciones nocturnas (20:00–08:00) de clientes en sus primeros 14 días.
4. Si falta un dato en una consulta real, anotar y avisar al dueño de la inmobiliaria para actualizar su planilla en < 2 min.

#### SOP 2 · Alta de cliente en 48 horas (Entrega principal)
1. **Minuto 0–20 (llamada):** Pedir links de 10–30 avisos activos y definir asesores (hasta 5) + criterios de derivación.
2. **Horas 1–12:** Cargar planilla compartida y `systemPrompt` en español paraguayo (*voseo*) con regla estricta de no inventar montos.
3. **Horas 12–24:** Probar 10 preguntas críticas en sandbox (USD/PYG, expensas, mascotas, cochera, garantía, propiedad reservada) y obtener visto bueno del dueño.
4. **Horas 24–48:** Vincular **Meta Coexistence** en pantalla compartida (confirmando que la app del celular sigue intacta), asociar tarjeta en Meta Business del cliente y validar 1 consulta + handoff en vivo.

#### SOP 3 · Manejo de reclamos y activación de Garantía SLA
1. Responder al cliente por WhatsApp humano en **< 15 minutos**.
2. Reproducir la conversación exacta en los logs y detectar si la falla fue **(a) dato desactualizado en planilla**, **(b) alucinación del prompt** o **(c) caída del webhook/LLM**.
3. Corregir la planilla o regla del `systemPrompt` en vivo y enviar captura de prueba corregida.
4. Si hubo violación objetiva del SLA (caída/demora > 10 s o monto inventado no presente en la ficha), aplicar bonificación automática del mes sin discusión.

#### SOP 4 · Cierre diario y control semanal de reposición
- **Cierre diario (18:30):** Marcar altas completadas, cobrar vencimientos de prueba (día 14) vía SIPAP y emitir factura electrónica (`e-Kuatia`).
- **Control semanal (viernes):** Revisar saldo OpenRouter, consumo de disco/backups en VPS y tasa de respuesta/conversión de la semana.

---

### 5. Stack mínimo de herramientas

| Función | Herramienta | Costo público | Por qué esta |
| --- | --- | --- | --- |
| **Motor Bot + Multi-tenant** | Puntocode NestJS + PostgreSQL + OpenRouter | Incluido en VPS (`US$24–35/mes`) + IA (`US$5/tenant`) | Ya desarrollado y operado por Puntocode sobre Meta Cloud API oficial. |
| **Catálogo editable sin CRM** | Google Sheets compartida por tenant | **US$0** | Cero curva de aprendizaje para inmobiliarias chicas y actualización instantánea. |
| **Facturación electrónica** | [e-Kuatia (DNIT)](https://ekuatia.dnit.gov.py) | **US$0** (sistema gratuito DNIT para contribuyentes habilitados) | Cumplimiento fiscal local en Paraguay sin costo de software extra. |
| **Soporte y agenda** | WhatsApp Business + Google Calendar | **US$0** | Mismo canal donde vive el cliente en Gran Asunción. |

---

### 6. Licencias, permisos e impuestos (Paraguay)

*Las normas cambian por municipio y actividad; confirmar cada punto con un contador o autoridad competente. No constituye asesoramiento legal ni tributario.*

- [ ] **Inscripción tributaria / RUC y obligaciones (IVA 10% / IRE):** Verificar régimen en la **DNIT** ([www.dnit.gov.py](https://www.dnit.gov.py)).
- [ ] **Facturación electrónica (SIFEN / e-Kuatia):** Habilitación en [ekuatia.dnit.gov.py](https://ekuatia.dnit.gov.py).
- [ ] **Constitución societaria (si opera como EAS / SRL) o unipersonal:** Trámite unificado en **SUACE** ([www.suace.gov.py](https://www.suace.gov.py)) o portal EAS ([eas.mic.gov.py](https://eas.mic.gov.py)).
- [ ] **Patente comercial municipal:** Confirmar en la Municipalidad correspondiente (Villa Elisa o Asunción) si la operación digital desde oficina/domicilio requiere patente anual.
- [ ] **Registro de marca (recomendado antes de escalar):** Búsqueda y solicitud en **DINAPI** ([joaju.dinapi.gov.py/marcas](https://joaju.dinapi.gov.py/marcas)) y dominio `.com.py` en [www.nic.py](https://www.nic.py/).
- [ ] **Seguro de responsabilidad / contratos:** Términos de servicio escritos aclarando alcance del bot, responsabilidad sobre datos cargados en la planilla y límites de la Garantía SLA.

---

### 7. Registro de riesgos (Top 10)

| # | Qué puede salir mal | Probabilidad | Impacto | Plan de respuesta |
| --- | --- | :---: | :---: | --- |
| 1 | **El cliente no actualiza su planilla** y el bot ofrece una propiedad ya alquilada o con precio viejo | Alta | Alto | Recordatorio semanal automático por WhatsApp al dueño ("¿Qué propiedades salieron esta semana?") + columna simple `Disponible / Reservada`. |
| 2 | **Error al vincular Meta Coexistence** (versión vieja de app o bloqueo de verificación comercial) | Media | Alto | Tener un número secundario listo como respaldo para no frenar la prueba de 14 días mientras se destraba Meta Business. |
| 3 | **Alucinación de precio, expensa o garantía** por prompt ambiguo | Media | Crítico | Regla dura de `systemPrompt` ("solo citar datos literales de la planilla; si falta, derivar al asesor") + prueba de 10 preguntas antes de salir a producción. |
| 4 | **Pico de mensajes fuera de CTWA** genera factura inesperada de Meta (`US$0,0113/msg`) | Media | Alto | Vincular siempre la tarjeta de Meta Business del propio cliente al dar el alta (nunca absorber excedentes ilimitados dentro de Gs. 250.000). |
| 5 | **Caída de OpenRouter o cambio de modelo** | Baja | Alto | Configurar modelo de respaldo (*fallback*) en OpenRouter y alerta automática si el tiempo de respuesta supera 10 s. |
| 6 | **Caída del VPS o base de datos** | Baja | Crítico | Backups diarios automáticos fuera del servidor y alerta de uptime cada 5 minutos. |
| 7 | **Los corredores no retoman los leads derivados** y culpan al bot | Alta | Alto | Handoff directo al mismo WhatsApp Business (Coexistence) + resumen semanal al dueño con total de leads calificados entregados. |
| 8 | **Operador/fundador enfermo o saturado** con altas de 48 h | Media | Medio | Tope estricto de 5 altas/mes al inicio y plantilla estándar de `systemPrompt` para bajar el alta de 2,5 h a ≤ 1 h. |
| 9 | **Mes lento de ventas (0–1 altas nuevas)** | Media | Medio | Fijos bajos (`US$60/mes`) permiten resistir sin quemar caja; activar alianzas con *traffickers* inmobiliarios que ya manejan pauta de 5–10 agencias. |
| 10 | **Competidor local (`Labia Bot` o `2clics`) copia el pitch de Coexistence** | Media | Medio | Diferenciarse con soporte humano en < 15 min en Gran Asunción y avanzar hacia lectura automática de fichas desde portales/CRMs para clientes Pro. |

## Plan de Lanzamiento

**Fecha de inicio:** 2 de diciembre de 2026 (`L-14`)  
**Fecha objetivo de lanzamiento público (`L`):** 16 de diciembre de 2026  
**Objetivo financiero de equilibrio (`cfo.md`):** **3 clientes pagos** a `Gs. 250.000/mes (+ IVA)` para cubrir fijos (`US$60/mes`).  
**Cupo de lanzamiento:** **5 altas asistidas/mes** con Alta Gs. 0 en 48 h + 14 días de prueba + Garantía SLA 30 días.

---

### 1. Prueba barata antes de gastar (`L-14` a `L-5`, costo US$0 en pauta)

Antes de encender los **US$200** de Meta Ads previstos en [numbers.json](numbers.json), validamos con compradores reales de Gran Asunción sin gastar en publicidad:

- **La prueba:** Enviar el **Guion 1** de [marketing.md](marketing.md) a **50 inmobiliarias y corredores** de Gran Asunción que hoy corren Meta Ads o publican en InfoCasas/Clasipar, ofreciéndoles probar el bot en vivo con **3 a 5 avisos suyos** y activar su piloto de 14 días (con compromiso de abono pleno a **Gs. 250.000/mes + IVA** si cumple el SLA al día 15).
- **Línea de éxito (definida antes de correr):**
  - ≥ **20% de respuesta** (10+ conversaciones reales)
  - ≥ **5 demos en vivo** sobre avisos reales
  - ≥ **2 a 3 clientes piloto activos** antes del `14 de diciembre`
- **Regla de freno:** Si con 50 contactos reales nadie activa la prueba ni agenda demo, **no se enciende la pauta de US$200**; se corrige la oferta (`/founder-offer`) o el precio (`/founder-pricing`) con el feedback real recogido.

---

### 2. Cuenta regresiva al lanzamiento (`2 dic → 16 dic`)

*Las tareas marcadas con **`[CRÍTICO]`** mueven la fecha de lanzamiento si se atrasan.*

| Semana / Fechas | Área | Tarea concreta | Responsable | Fecha límite |
| --- | --- | --- | --- | --- |
| **Sem 1** (2–6 dic) | **Producto / Demo** `[CRÍTICO]` | Armar **bot demo inmobiliario** en Puntocode con 5 propiedades ficticias de Asunción (USD/PYG, expensas, cochera, mascotas, requisitos) y verificar respuestas en `< 10 s` en *voseo*. | Fundador / Tech | **4 dic** |
| **Sem 1** (2–6 dic) | **Comercial** `[CRÍTICO]` | Relevar **50 prospectos activos** en Meta Ads Library + InfoCasas (Gran Asunción) y enviar primeros 25 mensajes (Guion 1). | Fundador | **6 dic** |
| **Sem 1** (2–6 dic) | **Legal / Cobro** | Definir medio de cobro local sin fricción (transferencia **SIPAP 0% comisión** + facturación con IVA 10% validada con contador) y texto simple de términos de prueba 14 días + Garantía SLA. | Fundador / Contador | **6 dic** |
| **Sem 2** (7–11 dic) | **Comercial** `[CRÍTICO]` | Completar los 50 envíos outbound + contactar 5 *traffickers* / agencias inmobiliarias en Asunción. Ejecutar demos en vivo y cerrar **1–3 primeros pilotos**. | Fundador | **11 dic** |
| **Sem 2** (7–11 dic) | **Piloto** `[CRÍTICO]` | Ejecutar el **Checklist de Alta en 48 h** (ver Sección 3) con el primer cliente piloto y medir sus primeras 48 h de consultas reales. | Fundador / Ops | **13 dic** |
| **Sem 2** (7–11 dic) | **Contenido / Marca** | Grabar 3 videos cortos reales (pantalla + celular): (1) Meta Coexistence sin perder chats, (2) bot respondiendo a las 22:15, (3) por qué evitar QR. *(Nota: identidad visual definitiva pendiente si se corre `/founder-brand`.)* | Fundador | **14 dic** |
| **Sem 3** (12–15 dic) | **Pauta / Pre-lanzamiento** `[CRÍTICO]` | Configurar **Anuncio 1** (Meta Ads Click-to-WhatsApp apuntando al bot demo) y verificar que el webhook y el registro de leads funcionen sin errores. | Fundador | **15 dic** |

---

### 3. Checklist operativo del Primer Piloto en 48 horas

Objetivo: pasar de la aceptación del cliente a **bot atendiendo en producción sobre sus campañas reales en ≤ 48 horas**, cumpliendo las condiciones de [board.md](board.md).

#### Horas 0–4 · Relevamiento sin fricción (reunión de 20 min por videollamada o WhatsApp)
- [ ] **Definir el número y canal:** Confirmar que el cliente usará **Meta Coexistence** (*Link to WhatsApp Business* en su línea actual) o un número secundario si prefiere probar aparte primero.
- [ ] **Recibir datos mínimos (sin tocar su CRM):** Pedir links de sus 10–30 propiedades activas con pauta (InfoCasas / web / PDF) y copiarlos en la **planilla compartida estándar** (columnas: título, zona, operación compra/alquiler, precio USD/PYG, expensas, cochera, mascotas, requisitos de garantía/ingresos, link/foto, estado disponible/reservado).
- [ ] **Definir reglas de derivación:** Nombre y WhatsApp del/los asesor(es) (hasta 5 en Plan Inmobiliaria), horario laboral vs. nocturno/fin de semana, y qué datos mínimos disparan el handoff (ej. compra/alquiler + zona + presupuesto + día/horario tentativo de visita).

#### Horas 4–24 · Configuración y pruebas en Sandbox
- [ ] **Crear tenant en Puntocode:** Cargar `systemPrompt` en español paraguayo (*voseo*), reglas estrictas de **cero alucinación** ("si un dato no figura en la ficha o planilla, no inventar y derivar al asesor") y datos de la planilla compartida.
- [ ] **Prueba de fuego (10 preguntas reales):** Testear con el número de prueba: precio en USD y Gs., expensas, mascotas, cochera, garantía de alquiler, propiedad no disponible, mensaje nocturno, nota de audio/texto corto y solicitud de visita.
- [ ] **Aprobación del dueño:** Enviar el link del bot en sandbox al dueño para que lo pruebe 10 minutos con sus propios avisos y apruebe el tono antes de tocar su línea principal.

#### Horas 24–48 · Activación Meta Coexistence y salida a producción
- [ ] **Vincular Meta Coexistence:** Guiar al cliente en pantalla compartida para conectar su WhatsApp Business App a la WABA de Puntocode (**verificando que siga viendo sus chats en el celular**).
- [ ] **Configurar pago directo en Meta Business:** Dejar asociada la tarjeta del cliente en su Meta Business Manager para que los excedentes fuera de las 72 h de CTWA y de los 1.000 mensajes gratis/mes vayan directo al costo oficial de Meta sin recargos.
- [ ] **Prueba end-to-end en vivo:** Enviar un mensaje real de prueba, confirmar respuesta en `< 10 s`, verificar resumen de calificación y confirmar que el asesor retoma la charla **desde el mismo WhatsApp Business** sin pedirle al cliente que repita datos.
- [ ] **Monitoreo primeras 48 h:** Revisar manualmente las primeras 10–15 conversaciones reales para ajustar cualquier frase o dato de la planilla.

---

### 4. Hoja de ruta del Día de Lanzamiento (`16 de diciembre de 2026`)

| Hora | Canal / Sistema | Acción | Plan B si algo falla |
| --- | --- | --- | --- |
| **08:00** | Servidor / WABA | Verificar estado de API de Puntocode, salud de OpenRouter, webhook de Meta y bot demo respondiendo en `< 5 s`. | Si hay latencia o error de webhook, pausar encendido de pauta hasta corregir en < 1 h. |
| **09:00** | Meta Ads | Encender **Anuncio 1** (*Click-to-WhatsApp*, `US$6,67/día`, Gran Asunción) apuntando directo al bot demo de Puntocode. | Si Meta rechaza el copy o video, publicar variante estática con Hook #2 (*Meta Coexistence*). |
| **10:00–13:00** | Outbound + Ads | Responder a los primeros corredores que prueben el bot demo; ofrecer agendar llamada de 15 min o cargar 3 avisos suyos en el día. | Si el bot demo no entiende una pregunta de un prospecto, tomar el chat en humano de inmediato y sumar la regla al prompt. |
| **15:00** | Instagram / Estados | Publicar video corto mostrando una consulta nocturna resuelta en 6 s + recordatorio de **5 cupos de Alta Gs. 0 en diciembre**. | — |
| **19:00** | Revisión del día | Auditar todas las conversaciones del bot demo del día, contar chats iniciados, costo por chat y demos agendadas. | Si costo por chat > `US$3,50` con 500+ impresiones, cambiar Hook al día siguiente. |

---

### 5. Los primeros 30 días (`16 dic → 15 ene`): qué medir y cuándo cambiar

#### Métricas semanales (tablero único)
1. **Clientes pagos activos vs. equilibrio CFO:** Meta mínima = **3 clientes pagos** (equilibrio operativo a Gs. 250.000/mes) en las primeras 4 semanas.
2. **Canal (Outbound + Meta Ads):** Meta = **≥ 15–20% respuesta outbound** y **costo por chat ≤ US$2,50** (`> US$3,50` dispara cambio de hook/creativo).
3. **Embudo de activación:** Meta = **≥ 25% de demos → prueba 14 días** y **≥ 50% de pruebas → pago mes 1**.

#### Revisiones obligatorias (Días 7, 14 y 30)
- **Día 7 (`23 dic`):**
  - *Preguntas:* ¿Cuántos chats entraron por Meta Ads y cuánto costó cada uno? ¿Qué objeción se repite en vivo? ¿Cuánto tardó realmente el onboarding del piloto #1 (fue ≤ 2,5 h)?
- **Día 14 (`30 dic`):**
  - *Preguntas:* ¿Los pilotos renovaron/pagaron el Mes 1 tras sus 14 días? ¿Hubo **cero bloqueos en Meta** y **cero alucinaciones** de precios/expensas? ¿Los asesores retomaron los leads sin volver al manejo manual?
- **Día 30 (`15 ene`):**
  - *Preguntas:* ¿Se alcanzó el punto de equilibrio (**3+ clientes pagos**)? ¿Cuál fue el CAC real frente al tope de **US$40–60**? ¿Qué pidieron los clientes pagos para subir a un eventual plan **Pro** (ej. lectura automática de `InfoCasas`/`Tokko`/`2clics` o seguimiento automático a leads fríos)?

_El panel consiste en compradores simulados y los números son proyecciones a partir de tus supuestos. Confirmá la demanda con clientes reales y los costos con cotizaciones reales antes de invertir. No constituye asesoramiento financiero, legal ni tributario._
