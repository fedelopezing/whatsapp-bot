# Plan de Lanzamiento y Checklist del Piloto en 48 h · Puntocode Inmobiliarias (Gran Asunción)

**Fecha de inicio:** 2 de diciembre de 2026 (`L-14`)  
**Fecha objetivo de lanzamiento público (`L`):** 16 de diciembre de 2026  
**Objetivo financiero de equilibrio (`cfo.md`):** **3 clientes pagos** a `Gs. 250.000/mes (+ IVA)` para cubrir fijos (`US$60/mes`).  
**Cupo de lanzamiento:** **5 altas asistidas/mes** con Alta Gs. 0 en 48 h + 14 días de prueba + Garantía SLA 30 días.

---

## 1. Prueba barata antes de gastar (`L-14` a `L-5`, costo US$0 en pauta)

Antes de encender los **US$200** de Meta Ads previstos en [numbers.json](numbers.json), validamos con compradores reales de Gran Asunción sin gastar en publicidad:

- **La prueba:** Enviar el **Guion 1** de [marketing.md](marketing.md) a **50 inmobiliarias y corredores** de Gran Asunción que hoy corren Meta Ads o publican en InfoCasas/Clasipar, ofreciéndoles probar el bot en vivo con **3 a 5 avisos suyos** y activar su piloto de 14 días (con compromiso de abono pleno a **Gs. 250.000/mes + IVA** si cumple el SLA al día 15).
- **Línea de éxito (definida antes de correr):**
  - ≥ **20% de respuesta** (10+ conversaciones reales)
  - ≥ **5 demos en vivo** sobre avisos reales
  - ≥ **2 a 3 clientes piloto activos** antes del `14 de diciembre`
- **Regla de freno:** Si con 50 contactos reales nadie activa la prueba ni agenda demo, **no se enciende la pauta de US$200**; se corrige la oferta (`/founder-offer`) o el precio (`/founder-pricing`) con el feedback real recogido.

---

## 2. Cuenta regresiva al lanzamiento (`2 dic → 16 dic`)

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

## 3. Checklist operativo del Primer Piloto en 48 horas

Objetivo: pasar de la aceptación del cliente a **bot atendiendo en producción sobre sus campañas reales en ≤ 48 horas**, cumpliendo las condiciones de [board.md](board.md).

### Horas 0–4 · Relevamiento sin fricción (reunión de 20 min por videollamada o WhatsApp)
- [ ] **Definir el número y canal:** Confirmar que el cliente usará **Meta Coexistence** (*Link to WhatsApp Business* en su línea actual) o un número secundario si prefiere probar aparte primero.
- [ ] **Recibir datos mínimos (sin tocar su CRM):** Pedir links de sus 10–30 propiedades activas con pauta (InfoCasas / web / PDF) y copiarlos en la **planilla compartida estándar** (columnas: título, zona, operación compra/alquiler, precio USD/PYG, expensas, cochera, mascotas, requisitos de garantía/ingresos, link/foto, estado disponible/reservado).
- [ ] **Definir reglas de derivación:** Nombre y WhatsApp del/los asesor(es) (hasta 5 en Plan Inmobiliaria), horario laboral vs. nocturno/fin de semana, y qué datos mínimos disparan el handoff (ej. compra/alquiler + zona + presupuesto + día/horario tentativo de visita).

### Horas 4–24 · Configuración y pruebas en Sandbox
- [ ] **Crear tenant en Puntocode:** Cargar `systemPrompt` en español paraguayo (*voseo*), reglas estrictas de **cero alucinación** ("si un dato no figura en la ficha o planilla, no inventar y derivar al asesor") y datos de la planilla compartida.
- [ ] **Prueba de fuego (10 preguntas reales):** Testear con el número de prueba: precio en USD y Gs., expensas, mascotas, cochera, garantía de alquiler, propiedad no disponible, mensaje nocturno, nota de audio/texto corto y solicitud de visita.
- [ ] **Aprobación del dueño:** Enviar el link del bot en sandbox al dueño para que lo pruebe 10 minutos con sus propios avisos y apruebe el tono antes de tocar su línea principal.

### Horas 24–48 · Activación Meta Coexistence y salida a producción
- [ ] **Vincular Meta Coexistence:** Guiar al cliente en pantalla compartida para conectar su WhatsApp Business App a la WABA de Puntocode (**verificando que siga viendo sus chats en el celular**).
- [ ] **Configurar pago directo en Meta Business:** Dejar asociada la tarjeta del cliente en su Meta Business Manager para que los excedentes fuera de las 72 h de CTWA y de los 1.000 mensajes gratis/mes vayan directo al costo oficial de Meta sin recargos.
- [ ] **Prueba end-to-end en vivo:** Enviar un mensaje real de prueba, confirmar respuesta en `< 10 s`, verificar resumen de calificación y confirmar que el asesor retoma la charla **desde el mismo WhatsApp Business** sin pedirle al cliente que repita datos.
- [ ] **Monitoreo primeras 48 h:** Revisar manualmente las primeras 10–15 conversaciones reales para ajustar cualquier frase o dato de la planilla.

---

## 4. Hoja de ruta del Día de Lanzamiento (`16 de diciembre de 2026`)

| Hora | Canal / Sistema | Acción | Plan B si algo falla |
| --- | --- | --- | --- |
| **08:00** | Servidor / WABA | Verificar estado de API de Puntocode, salud de OpenRouter, webhook de Meta y bot demo respondiendo en `< 5 s`. | Si hay latencia o error de webhook, pausar encendido de pauta hasta corregir en < 1 h. |
| **09:00** | Meta Ads | Encender **Anuncio 1** (*Click-to-WhatsApp*, `US$6,67/día`, Gran Asunción) apuntando directo al bot demo de Puntocode. | Si Meta rechaza el copy o video, publicar variante estática con Hook #2 (*Meta Coexistence*). |
| **10:00–13:00** | Outbound + Ads | Responder a los primeros corredores que prueben el bot demo; ofrecer agendar llamada de 15 min o cargar 3 avisos suyos en el día. | Si el bot demo no entiende una pregunta de un prospecto, tomar el chat en humano de inmediato y sumar la regla al prompt. |
| **15:00** | Instagram / Estados | Publicar video corto mostrando una consulta nocturna resuelta en 6 s + recordatorio de **5 cupos de Alta Gs. 0 en diciembre**. | — |
| **19:00** | Revisión del día | Auditar todas las conversaciones del bot demo del día, contar chats iniciados, costo por chat y demos agendadas. | Si costo por chat > `US$3,50` con 500+ impresiones, cambiar Hook al día siguiente. |

---

## 5. Los primeros 30 días (`16 dic → 15 ene`): qué medir y cuándo cambiar

### Métricas semanales (tablero único)
1. **Clientes pagos activos vs. equilibrio CFO:** Meta mínima = **3 clientes pagos** (equilibrio operativo a Gs. 250.000/mes) en las primeras 4 semanas.
2. **Canal (Outbound + Meta Ads):** Meta = **≥ 15–20% respuesta outbound** y **costo por chat ≤ US$2,50** (`> US$3,50` dispara cambio de hook/creativo).
3. **Embudo de activación:** Meta = **≥ 25% de demos → prueba 14 días** y **≥ 50% de pruebas → pago mes 1**.

### Revisiones obligatorias (Días 7, 14 y 30)
- **Día 7 (`23 dic`):**
  - *Preguntas:* ¿Cuántos chats entraron por Meta Ads y cuánto costó cada uno? ¿Qué objeción se repite en vivo? ¿Cuánto tardó realmente el onboarding del piloto #1 (fue ≤ 2,5 h)?
- **Día 14 (`30 dic`):**
  - *Preguntas:* ¿Los pilotos renovaron/pagaron el Mes 1 tras sus 14 días? ¿Hubo **cero bloqueos en Meta** y **cero alucinaciones** de precios/expensas? ¿Los asesores retomaron los leads sin volver al manejo manual?
- **Día 30 (`15 ene`):**
  - *Preguntas:* ¿Se alcanzó el punto de equilibrio (**3+ clientes pagos**)? ¿Cuál fue el CAC real frente al tope de **US$40–60**? ¿Qué pidieron los clientes pagos para subir a un eventual plan **Pro** (ej. lectura automática de `InfoCasas`/`Tokko`/`2clics` o seguimiento automático a leads fríos)?
