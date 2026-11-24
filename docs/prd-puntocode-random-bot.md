# PRD: Bot Unificado de WhatsApp con IA (Puntocode + RANDOM 3D)

- **Producto:** Puntocode WhatsApp AI Bot Engine (`puntocode-whatsapp-bot`)
- **Tenant #1 (MVP):** `puntocode-random` (`+595 984 806 174`)
- **Estado:** Implementado en código / Listo para configuración de producción
- **Fecha:** Noviembre 2026

---

## 1. Problema y Oportunidad

Actualmente se operan dos líneas de negocio distintas desde un **único número de WhatsApp Business (`+595 984 806 174`)** con presupuesto inicial de infraestructura en **\$0**:

1. **Puntocode** (Desarrollo Web, Sistemas a medida con Facturación Electrónica SIFEN y Apps Móviles en Paraguay): dueño de la identidad visual del número (logo, nombre y descripción).
2. **RANDOM | Premium 3D Prints** (Accesorios funcionales geek para escritorio y figuras personalizadas impresas en 3D en Asunción y Gran Asunción): utiliza a Puntocode como intermediario comercial y canal de pedidos.

**Fricciones a resolver:**
- Un cliente que llega desde Instagram (`@random.3dprints`) o Taplink puede confundirse al ver el logo y nombre de **Puntocode** si el chat no aclara de inmediato que está en el canal oficial de RANDOM.
- Quien escribe un mensaje genérico (`"Hola"`, `"Buenas"`, `"Info"`) no indica si busca software o impresión 3D.
- Responder manualmente todas las consultas iniciales consume tiempo antes de contar con los datos mínimos para cotizar.
- Se busca validar el motor como un **producto Multi-Tenant** reutilizable para vender *"Tu propio WhatsApp con IA"* a futuros clientes de Puntocode sin clonar repositorios ni levantar servidores adicionales por cliente.

---

## 2. Objetivos del Producto

### Objetivos de Negocio
- Atender 24/7 las consultas iniciales de **Puntocode** y **RANDOM** desde el mismo número con costo de mensajería en **\$0** (ventana gratuita de conversaciones de servicio de WhatsApp Cloud API).
- Calificar y recolectar los **3 datos clave** de cada prospecto antes de derivar al dueño (Fede) para cerrar presupuesto, envío o cobro de seña.
- Mantener la identidad y el tono propio de cada marca sin mezclar precios ni condiciones comerciales.

### Criterios de Éxito (MVP)
- **Identificación automática de origen:** 100% de los enlaces `wa.me` provenientes de `puntocode.com.py` y de `@random.3dprints` / Taplink entran directo al perfil de IA correspondiente sin pasar por menús innecesarios.
- **Desambiguación sin costo de IA:** Mensajes genéricos (`"Hola"`) reciben botones interactivos nativos en < 1 segundo sin consumir tokens de OpenRouter.
- **Cero interferencia en cierre manual:** Una vez derivada la conversación (`HUMAN_HANDOFF`), el bot permanece en silencio durante 24 horas de inactividad para permitir atención humana directa desde el celular.

---

## 3. Arquitectura Multi-Tenant (Visión de Producto)

Aunque el primer objetivo es resolver **Puntocode + RANDOM**, el sistema está construido como un motor **Multi-Tenant** identificado por el `phone_number_id` de Meta:

- **Cliente estándar (1 perfil en `profiles`):** Todo mensaje entra directo a la IA de ese negocio sin mostrar botones de selección.
- **Cliente multi-marca o multi-área (2+ perfiles en `profiles`, caso `puntocode-random`):** Habilita el enrutador híbrido por enlaces/keywords y botones interactivos de bienvenida.

---

## 4. Flujos de Conversación y Enrutamiento

```mermaid
flowchart TD
    A["Mensaje entrante en WhatsApp (+595 984 806 174)"] --> B{"¿Sesión en HUMAN_HANDOFF < 24h?"}
    B -->|Sí| C["Archivar mensaje en Postgres y guardar silencio"]
    B -->|No / Expiró 24h| D{"¿Es imagen, audio o documento?"}
    D -->|Sí| E["Handoff inmediato + Alerta por Email/WhatsApp"]
    D -->|No| F["Enrutador Híbrido (WhatsappRouterService)"]
    F -->|Formulario completo web Puntocode| E
    F -->|Link o keywords Puntocode| G["IA OpenRouter · Perfil Puntocode"]
    F -->|Link o keywords RANDOM / 3D| H["IA OpenRouter · Perfil RANDOM"]
    F -->|Saludo genérico 'Hola'| I["Enviar 2 botones interactivos (0 tokens IA)"]
    I -->|Elige Desarrollo & Web| G
    I -->|Elige Impresión 3D| H
    G -->|Recolecta 3 datos + HANDOFF_READY| E
    H -->|Recolecta 3 datos + HANDOFF_READY| E
```

### Escenarios Detallados

1. **Origen Web de Puntocode (`puntocode.com.py`):**
   - **Botones directos de planes/servicios/portafolio:** Todos inician con `"Hola Puntocode, ..."`. El enrutador asigna el perfil `puntocode` y responde la IA con contexto de desarrollo.
   - **Formulario prearmado de contacto:** Si incluye `"Hola Puntocode, quisiera cotizar:"` + `"Nombre:"` + `"Correo:"`, el bot confirma recepción inmediata y pasa directo a `HUMAN_HANDOFF` enviando la alerta.
2. **Origen Redes de RANDOM (`@random.3dprints` / Taplink):**
   - Enlaces `wa.me` prearmados (ej. `"Hola RANDOM, vi su Instagram..."`) o palabras clave (`3d`, `soporte`, `auricular`, `mando`, `setup`, `gamertag`, `figura`) activan directo el perfil `random`.
   - En el primer saludo, la IA aclara: *"¡Hola! Estás en el WhatsApp oficial de **RANDOM | Premium 3D Prints** (gestionado por Puntocode)."*
3. **Mensaje Genérico (`"Hola"`, `"Buenas"`, `"Info"`):**
   - El bot responde con 2 botones interactivos de WhatsApp Cloud API (con fallback automático a lista numerada `1` / `2`):
     - `💻 Desarrollo & Web` (Puntocode)
     - `🖨️ Impresión 3D` (RANDOM)
   - Al tocar un botón, se fija el perfil en PostgreSQL y se envía el saludo inicial de esa marca.
4. **Solicitud de Persona o Envío de Multimedia:**
   - Si el cliente envía una foto (ej. foto de su setup o foto para figura 3D), audio o documento, o pide hablar con una persona/ingeniero/Fede, el bot confirma recepción y ejecuta `HUMAN_HANDOFF` inmediato.

---

## 5. Reglas de Negocio por Vertical

### Vertical A: Puntocode (`profile.id = 'puntocode'`)
- **Oferta y precios referenciales:**
  - Landing Page: desde **Gs. 1.200.000** (captación rápida para pauta en Google/Meta hacia WhatsApp).
  - Web Corporativa: desde **Gs. 3.500.000** (hasta 6 secciones a medida, catálogo a WhatsApp, noticias autogestionables).
  - Sistemas de Gestión / Facturación Electrónica SIFEN (DNIT) y Apps Móviles (Android & iOS): bajo cotización personalizada.
  - Condiciones: código a medida, contrato formal **50/50**, base en Villa Elisa, Paraguay.
- **3 datos a recolectar antes de derivar (`[HANDOFF_READY]`):**
  1. Nombre y rubro o empresa.
  2. Qué necesita resolver o funcionalidades principales.
  3. Preferencia entre presupuesto directo por chat o llamada breve de relevamiento.

### Vertical B: RANDOM | Premium 3D Prints (`profile.id = 'random'`)
- **Oferta y precios referenciales:**
  - Accesorios funcionales geek para escritorio (soportes para auriculares, mandos, celulares, lapiceros): **Gs. 80.000 a Gs. 250.000** según tamaño y complejidad. Personalización de colores, nombre/gamertag y medidas según modelo de hardware.
  - Figuras personalizadas a partir de fotografías: **Gs. 130.000** (13 cm de altura, diseño digital + impresión 3D + pintura + caja de presentación).
  - Condiciones: seña del **50%** para iniciar, elaboración en **5 a 7 días hábiles**, delivery (Asunción y Gran Asunción) o encomienda a todo el país con costo aparte según zona, o **retiro sin costo** en Villa Elisa.
- **Voz y restricciones estrictas:**
  - Voseo paraguayo natural (*"contanos"*, *"elegí"*, *"pedí"*, *"escribinos"*), sobrio y concreto.
  - No inventar escasez falsa, plazos menores ni destacar *"pintado a mano"* como argumento principal.
- **3 datos a recolectar antes de derivar (`[HANDOFF_READY]`):**
  1. Producto buscado (y modelo de auricular/mando/celular si es accesorio; confirmación de 13 cm si es figura).
  2. Personalización deseada (colores del setup + nombre/gamertag, o confirmación de fotos).
  3. Ciudad/barrio para cotizar envío o retiro sin costo.

---

## 6. Handoff Humano y Notificaciones

- **Estado en BD:** `WhatsappSession.status` cambia a `HUMAN_HANDOFF` y guarda `handoffAt` y `leadSummary`.
- **Ventana de silencio:** Durante `handoffTtlHours` (**24 horas** desde `lastInteractionAt`), el bot archiva los mensajes entrantes del cliente pero **no envía respuestas automáticas**, permitiendo atención humana manual. Transcurridas las 24h sin actividad, la sesión vuelve a `ACTIVE_BOT`.
- **Reseteo manual:** Disponible vía `POST /api/v1/admin/sessions/:sessionId/reset` (con `x-api-key`).
- **Alertas automáticas al derivar:**
  - **Email (Resend):** Resumen de últimos mensajes, perfil (`Puntocode` o `RANDOM`), datos del cliente y botón directo `https://wa.me/<telefono>`.
  - **WhatsApp Admin (opcional):** Envío del mismo resumen a `notificationWhatsapp` / `WHATSAPP_ADMIN_PHONE` si está configurado con un número distinto al del cliente.

---

## 7. Stack Técnico e Infraestructura

- **Backend:** NestJS 10 + TypeScript + TypeORM + Swagger (`/api/v1/docs`).
- **Base de Datos:** PostgreSQL (`puntocode_whatsapp_bot` en servidor Linode CentOS, separada de `vyma_db`).
- **IA:** OpenRouter (`https://openrouter.ai/api/v1`) con modelo gratuito por defecto (`openrouter/free`).
- **Mensajería:** WhatsApp Cloud API oficial de Meta (`v21.0`).
- **Endpoints principales:**
  - `GET /api/v1/whatsapp/webhook` — Verificación de Meta (`hub.verify_token`).
  - `POST /api/v1/whatsapp/webhook` — Recepción de mensajes entrantes.
  - `GET/POST/PATCH /api/v1/admin/tenants` — Gestión de clientes/tenants (`x-api-key`).
  - `GET /api/v1/admin/sessions` y `POST /api/v1/admin/sessions/:sessionId/reset` — Monitoreo y control de sesiones (`x-api-key`).

---

## 8. Checklist de Lanzamiento en Producción

- [ ] **PostgreSQL en Linode:** Crear base de datos `puntocode_whatsapp_bot`.
- [ ] **Variables de entorno (`.env`):** Configurar `DB_*`, `ADMIN_API_KEY`, `OPENROUTER_API_KEY`, `RESEND_API_KEY`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_ACCESS_TOKEN` y `WHATSAPP_PHONE_NUMBER_ID`.
- [ ] **Reverse Proxy + SSL:** Exponer el puerto `3005` bajo HTTPS (ej. `https://bot.puntocode.com.py`).
- [ ] **Meta Developers:** Configurar Callback URL (`https://bot.puntocode.com.py/api/v1/whatsapp/webhook`), Verify Token y suscribirse al campo `messages`.
- [ ] **Perfil WhatsApp Business:** Actualizar descripción a *"Puntocode · Desarrollo de Software & Web | Canal oficial de pedidos de RANDOM 3D Prints"*.
- [ ] **Redes RANDOM:** Publicar los enlaces `wa.me` documentados en `random/docs/enlaces-whatsapp-bot.md` en Instagram bio/historias y Taplink.
- [ ] **Prueba end-to-end:** Validar los 4 flujos (saludo `"Hola"` -> botones, link RANDOM, link Puntocode y handoff + silencio 24h).
