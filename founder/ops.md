# Operaciones Día 1 · Puntocode Inmo (Gran Asunción)

Manual operativo para ejecutar el servicio desde el día 1 sin fricciones, alineado a [idea.md](idea.md), [offer.md](offer.md), [numbers.json](numbers.json) y [launch.md](launch.md).

---

## 1. Ciclo diario de operación (de primera hora a cierre)

*Los pasos marcados con **`[CLIENTE]`** son visibles directamente para la inmobiliaria o sus interesados.*

1. **08:00 · Apertura técnica (10 min):** Verificar salud del servidor, logs de webhook de Meta Cloud API, saldo en OpenRouter y errores de la noche.
2. **08:15 · Auditoría nocturna de conversaciones (15 min):** Revisar chats atendidos entre las 20:00 y las 08:00 en los tenants activos; detectar preguntas sin respuesta o cambios de precio/expensas no cargados en la planilla.
3. **09:00–12:00 · Altas 48 h y demos `[CLIENTE]` (60–90 min):** Ejecutar onboarding de nuevos clientes (planilla compartida, pruebas en sandbox, vinculación de **Meta Coexistence**) y demos en vivo.
4. **12:00–18:00 · Soporte reactivo y prospección `[CLIENTE]` (45–60 min):** Responder tickets por WhatsApp en `< 15 min`, actualizar planillas si un cliente pide ayuda y enviar prospección/seguimiento.
5. **18:30 · Cierre y control de facturación (15 min):** Registrar nuevos vencimientos de prueba 14 días, enviar recordatorios de cobro por transferencia SIPAP / factura electrónica e-Kuatia y respaldar estado diario.
6. **20:00–08:00 · Guardia automatizada `[CLIENTE]`:** El bot atiende 24/7 en `< 10 s`, califica y deja el resumen listo para que el asesor retome al día siguiente (o al instante si trabaja de noche).

---

## 2. Proveedores e insumos clave (con precios públicos)

| Insumo / Rol | Proveedor 1 | Proveedor 2 | Costo público / referencia | Plazo y pago | ¿Cambia `numbers.json`? |
| --- | --- | --- | --- | --- | --- |
| **Motor de IA (LLM)** | [OpenRouter](https://openrouter.ai/) | [OpenAI API](https://openai.com/api/pricing/) | **~US$5,00/mes por tenant** (dato del fundador hasta 60k resp./mes) | Inmediato, prepago/tarjeta USD | No (ya modelado en `US$5,00`) |
| **Canal WhatsApp Oficial** | [Meta Cloud API](https://business.whatsapp.com/products/platform-pricing) (WABA Puntocode + Coexistence) | — | Primeros 1.000 msg servicio/mes y 72 h CTWA **US$0**; luego **US$0,0113/msg** en Rest of LatAm ([UseInvent](https://www.useinvent.com/)) | Inmediato; excedente directo en tarjeta del cliente | No (ya modelado `US$2,26` conservador) |
| **Servidor VPS + DB** | [DigitalOcean](https://www.digitalocean.com/pricing/droplets) (4 GiB / 2 vCPU) | [Hetzner Cloud](https://www.hetzner.com/cloud) (CX23 4 GiB) | DigitalOcean **US$24/mes** · Hetzner **€5,49 (~US$6,49)/mes** + IPv4 $0,60 | Inmediato, mensual con tarjeta USD | No (`US$35/mes` fijos en `numbers.json` cubre con margen) |
| **Planilla compartida** | [Google Sheets / Workspace](https://workspace.google.com/) | — | **US$0** (plan gratuito suficiente para MVP) | Inmediato | No |
| **Cobro local (Paraguay)** | Transferencia bancaria **SIPAP** | Pasarela local (Bancard / Pagopar) | SIPAP **US$0** · Pasarela **~3,5% estimado** | Acreditación inmediata / 48 h | No (modelado `US$1,38` conservador) |

---

## 3. Personas y turnos (Mes 1 lento vs. Plan de 28 clientes)

- **Mes 1 (1–4 clientes activos):** Operado 100% por el **Fundador / Operador único** (~1,5–2 h/día entre soporte, altas en 48 h y prospección). Sin nómina fija externa (`US$0` en `fixed_monthly`).
- **A volumen de plan (28 clientes activos):**
  - **Onboarding (4–5 altas/mes × 2,5 h):** ~12,5 h/mes.
  - **Soporte continuo (28 clientes × 15 min/mes):** ~7 h/mes.
  - **Monitoreo y operación diaria:** ~10 h/mes (total ~30 h/mes de soporte/ops, cubierto por 1 operador part-time o el fundador).
- **Referencia salarial local (Paraguay):** El salario mínimo legal vigente desde el 1 de julio de 2026 (Decreto N.º 6.225/2026) es **Gs. 3.044.000/mes** (**Gs. 12.683/hora diurna**; [MTESS](https://www.mtess.gov.py/)). En `numbers.json` se presupuestó el tiempo técnico de onboarding y soporte a **US$12/hora (~Gs. 75.840/hora)** — muy por encima del mínimo legal. *Si se contrata personal en relación de dependencia, un contador debe sumar aportes a IPS, aguinaldo y cargas laborales.*

---

## 4. Rutinas operativas (SOPs de una página)

### SOP 1 · Apertura diaria (08:00–08:30)
1. Verificar estado de la API de Puntocode y webhook de Meta (enviar mensaje de prueba al bot demo).
2. Revisar saldo de OpenRouter (alerta mínima: mantener ≥ US$20 de respaldo).
3. Auditar las conversaciones nocturnas (20:00–08:00) de clientes en sus primeros 14 días.
4. Si falta un dato en una consulta real, anotar y avisar al dueño de la inmobiliaria para actualizar su planilla en < 2 min.

### SOP 2 · Alta de cliente en 48 horas (Entrega principal)
1. **Minuto 0–20 (llamada):** Pedir links de 10–30 avisos activos y definir asesores (hasta 5) + criterios de derivación.
2. **Horas 1–12:** Cargar planilla compartida y `systemPrompt` en español paraguayo (*voseo*) con regla estricta de no inventar montos.
3. **Horas 12–24:** Probar 10 preguntas críticas en sandbox (USD/PYG, expensas, mascotas, cochera, garantía, propiedad reservada) y obtener visto bueno del dueño.
4. **Horas 24–48:** Vincular **Meta Coexistence** en pantalla compartida (confirmando que la app del celular sigue intacta), asociar tarjeta en Meta Business del cliente y validar 1 consulta + handoff en vivo.

### SOP 3 · Manejo de reclamos y activación de Garantía SLA
1. Responder al cliente por WhatsApp humano en **< 15 minutos**.
2. Reproducir la conversación exacta en los logs y detectar si la falla fue **(a) dato desactualizado en planilla**, **(b) alucinación del prompt** o **(c) caída del webhook/LLM**.
3. Corregir la planilla o regla del `systemPrompt` en vivo y enviar captura de prueba corregida.
4. Si hubo violación objetiva del SLA (caída/demora > 10 s o monto inventado no presente en la ficha), aplicar bonificación automática del mes sin discusión.

### SOP 4 · Cierre diario y control semanal de reposición
- **Cierre diario (18:30):** Marcar altas completadas, cobrar vencimientos de prueba (día 14) vía SIPAP y emitir factura electrónica (`e-Kuatia`).
- **Control semanal (viernes):** Revisar saldo OpenRouter, consumo de disco/backups en VPS y tasa de respuesta/conversión de la semana.

---

## 5. Stack mínimo de herramientas

| Función | Herramienta | Costo público | Por qué esta |
| --- | --- | --- | --- |
| **Motor Bot + Multi-tenant** | Puntocode NestJS + PostgreSQL + OpenRouter | Incluido en VPS (`US$24–35/mes`) + IA (`US$5/tenant`) | Ya desarrollado y operado por Puntocode sobre Meta Cloud API oficial. |
| **Catálogo editable sin CRM** | Google Sheets compartida por tenant | **US$0** | Cero curva de aprendizaje para inmobiliarias chicas y actualización instantánea. |
| **Facturación electrónica** | [e-Kuatia (DNIT)](https://ekuatia.dnit.gov.py) | **US$0** (sistema gratuito DNIT para contribuyentes habilitados) | Cumplimiento fiscal local en Paraguay sin costo de software extra. |
| **Soporte y agenda** | WhatsApp Business + Google Calendar | **US$0** | Mismo canal donde vive el cliente en Gran Asunción. |

---

## 6. Licencias, permisos e impuestos (Paraguay)

*Las normas cambian por municipio y actividad; confirmar cada punto con un contador o autoridad competente. No constituye asesoramiento legal ni tributario.*

- [ ] **Inscripción tributaria / RUC y obligaciones (IVA 10% / IRE):** Verificar régimen en la **DNIT** ([www.dnit.gov.py](https://www.dnit.gov.py)).
- [ ] **Facturación electrónica (SIFEN / e-Kuatia):** Habilitación en [ekuatia.dnit.gov.py](https://ekuatia.dnit.gov.py).
- [ ] **Constitución societaria (si opera como EAS / SRL) o unipersonal:** Trámite unificado en **SUACE** ([www.suace.gov.py](https://www.suace.gov.py)) o portal EAS ([eas.mic.gov.py](https://eas.mic.gov.py)).
- [ ] **Patente comercial municipal:** Confirmar en la Municipalidad correspondiente (Villa Elisa o Asunción) si la operación digital desde oficina/domicilio requiere patente anual.
- [ ] **Registro de marca (recomendado antes de escalar):** Búsqueda y solicitud en **DINAPI** ([joaju.dinapi.gov.py/marcas](https://joaju.dinapi.gov.py/marcas)) y dominio `.com.py` en [www.nic.py](https://www.nic.py/).
- [ ] **Seguro de responsabilidad / contratos:** Términos de servicio escritos aclarando alcance del bot, responsabilidad sobre datos cargados en la planilla y límites de la Garantía SLA.

---

## 7. Registro de riesgos (Top 10)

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
