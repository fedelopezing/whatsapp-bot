# Resumen Ejecutivo · Módulo `whatsapp`

## 1. Propósito del módulo

El módulo `src/whatsapp` recibe los eventos de **Meta WhatsApp Cloud API**, valida su autenticidad, persiste las entradas de forma idempotente y las procesa mediante un worker asíncrono (`WhatsappInboxWorkerService`) que enruta cada mensaje al perfil comercial correspondiente, consulta a **OpenRouter**, responde por Cloud API y gestiona la derivación humana (`HUMAN_HANDOFF`) con alertas independientes por correo y WhatsApp.

---

## 2. Arquitectura Hexagonal del módulo

| Capa | Ubicación | Responsabilidad |
| --- | --- | --- |
| **Domain** | `src/whatsapp/domain/` | Modelos (`WhatsappSession`, `WhatsappTenantConfig`, `WhatsappInboundEvent`, `WhatsappOutboundEffect`), errores (`SessionNotFoundError`, `InvalidWebhookEnvelopeError`, etc.), 7 puertos (`WhatsappTenantLookupPort`, `WhatsappSessionRepositoryPort`, `WhatsappInboundEventRepositoryPort`, `WhatsappOutboundEffectRepositoryPort`, `WhatsappCloudApiPort`, `WhatsappAiProviderPort`, `WhatsappNotificationPort`) y lógica pura (`WhatsappRouterDomain`, `whatsapp-profile-qualification.domain.ts`, `whatsapp-webhook-payload.domain.ts`). |
| **Application** | `src/whatsapp/application/` | `WhatsappInboundService` (admisión y deduplicación), `WhatsappBotService` (orquestación de sesión, enrutamiento, calificación, IA y handoff) y `WhatsappInboxWorkerService` (polling con leases y despacho de efectos). |
| **Infrastructure · HTTP** | `src/whatsapp/infrastructure/http/` | `WhatsappWebhookController` (`/api/v1/whatsapp/webhook`), `WhatsappAdminController` (`/api/v1/admin/sessions`), DTOs, verificación HMAC (`whatsapp-signature.util.ts`), Swagger decorators y `whatsapp-exception.util.ts`. |
| **Infrastructure · Persistence** | `src/whatsapp/infrastructure/persistence/` | Entidades ORM (`whatsapp_sessions`, `whatsapp_inbound_events`, `whatsapp_outbound_effects`), mappers y repositorios TypeORM (`FOR UPDATE SKIP LOCKED` y leases). |
| **Infrastructure · Providers** | `src/whatsapp/infrastructure/providers/` | Adaptadores hacia `TenantsService` (`TenantsLookupAdapter`), Meta Graph (`MetaCloudApiAdapter`), OpenRouter (`OpenRouterAiAdapter`) y Resend + alerta WhatsApp (`HandoffNotificationAdapter`). |

---

## 3. Flujo funcional completo (con Worker de Fase 3)

1. **Admisión (`POST /api/v1/whatsapp/webhook`):**
   - Verifica `X-Hub-Signature-256` (HMAC-SHA256 sobre el cuerpo crudo).
   - Valida el sobre JSON y persiste cada mensaje en `whatsapp_inbound_events` (`status = 'pending'`) deduplicado por `(tenant_id, provider_message_id)`. Responde `200 {"received":true}`.
2. **Worker de entrada (`WhatsappInboxWorkerService`):**
   - Corre automáticamente cada `WHATSAPP_WORKER_POLL_MS` (default `1000 ms`, desactivable con `WHATSAPP_WORKER_ENABLED=false`).
   - Reclama el evento más antiguo listo por `(tenant_id, phone_number)` con lease y llama a `WhatsappBotService.processInboundEvent`.
3. **Procesamiento de conversación e IA (`WhatsappBotService`):**
   - Si la sesión está en `HUMAN_HANDOFF` dentro de `handoffTtlHours` (24h por defecto), archiva el mensaje sin responder.
   - En tenants de **2+ perfiles** (`puntocode-random`):
     - Un saludo genérico (`"Hola"`) responde con botones interactivos (sin consumir tokens de IA).
     - Un mensaje con palabras clave o prefijo de marca (`"Hola Puntocode, ..."`, `"Quiero una figura 3D..."`) o un tenant de **1 perfil** activa la **IA (OpenRouter)** de inmediato.
   - Si OpenRouter falla o no hay `OPENROUTER_API_KEY`, el bot deriva de forma segura a `HUMAN_HANDOFF` con `handoffReason = 'ai_unavailable'`.
4. **Derivación y Worker de salida (`whatsapp_outbound_effects`):**
   - Al completarse la calificación (`qualification_completed` / `ai_handoff_marker`), formulario (`prefilled_form`), pedido humano (`human_requested`), media (`media_received:<tipo>`) o fallo de IA, encola efectos independientes por destinatario (`email` y `whatsapp`).
   - Reintenta fallos transitorios hasta 5 veces con backoff y marca `uncertain` ante timeouts ambiguos.

---

## 4. Cómo probar la IA de punta a punta

### Requisitos previos en `.env`
1. `OPENROUTER_API_KEY`: tu API key real de OpenRouter (para que `OpenRouterAiAdapter` consulte al modelo y no haga fallback a `ai_unavailable`).
2. `WHATSAPP_AI_MODEL`: modelo a usar (ej. `openrouter/free` o el configurado en el tenant).
3. `WHATSAPP_APP_SECRET` y `WHATSAPP_VERIFY_TOKEN`: credenciales de tu app en Meta.
4. `WHATSAPP_PHONE_NUMBER_ID` y `WHATSAPP_ACCESS_TOKEN`: ID del Test Number (o tu número oficial) y token de acceso de Meta.
5. `WHATSAPP_ADMIN_PHONE`: tu número personal en formato dígitos (ej. `595981123456`).
6. Levantá el servidor con `npm run start:dev` (el worker arranca automáticamente).

---

### Opción A · Probar la IA desde WhatsApp real (con túnel HTTPS)
1. Exponé tu puerto local: `ngrok http 3005` y configurá la URL `https://<tu-tunel>/api/v1/whatsapp/webhook` en Meta Developers (campo **`messages`** suscrito).
2. Verificá que tu celular esté agregado en **Paso 1 → Para → Administrar lista de números de teléfono**.
3. **Caso 1 — Menú + IA (multi-perfil `puntocode-random`):**
   - Enviá `"Hola"` → el bot te responde con botones (`💻 Desarrollo & Web` / `🖨️ Impresión 3D`) sin gastar tokens.
   - Elegí un botón → el bot te saluda con el `initialGreeting` del perfil.
   - Escribí una consulta (ej. *"Necesito una web corporativa para mi estudio jurídico"*) → **OpenRouter** extrae los datos y el bot te responde pidiendo solo los datos faltantes hasta completar el handoff.
4. **Caso 2 — Entrada directa a la IA:**
   - Enviá directamente *"Hola Puntocode, quiero cotizar un sistema SIFEN"* o *"Hola RANDOM, quiero una figura 3D de 13 cm"* → entra directo al perfil y responde usando la IA en el mismo turno.
5. **Reactivar el bot tras un handoff:**
   - Llamá a `POST /api/v1/admin/sessions/{{sessionId}}/reset` (con `x-api-key`) para volver la sesión de `HUMAN_HANDOFF` a `ACTIVE_BOT` y seguir probando.

---

### Opción B · Probar la IA desde Postman (sin esperar a Meta)
- **Base URL local:** `http://localhost:3005/api/v1`
- **Swagger interactivo:** `http://localhost:3005/api/v1/docs`

1. **Verificación GET (Handshake):**
   `GET {{baseUrl}}/whatsapp/webhook?hub.mode=subscribe&hub.verify_token={{WHATSAPP_VERIFY_TOKEN}}&hub.challenge=1234567890`
2. **Enviar un mensaje que dispare OpenRouter (`POST {{baseUrl}}/whatsapp/webhook`):**
   - **Pre-request Script en Postman:**
     ```javascript
     const secret = pm.environment.get('WHATSAPP_APP_SECRET') || pm.collectionVariables.get('WHATSAPP_APP_SECRET');
     const rawBody = pm.request.body.raw;
     const hash = CryptoJS.HmacSHA256(rawBody, secret).toString(CryptoJS.enc.Hex);
     pm.request.headers.upsert({ key: 'X-Hub-Signature-256', value: 'sha256=' + hash });
     ```
   - **Body (raw JSON):** cambiá `phone_number_id` por el de tu tenant activo y `wamid` por un ID único en cada envío (si repetís el mismo `id`, la bandeja lo deduplica como duplicado):
     ```json
     {
       "object": "whatsapp_business_account",
       "entry": [
         {
           "id": "100000000000001",
           "changes": [
             {
               "field": "messages",
               "value": {
                 "messaging_product": "whatsapp",
                 "metadata": {
                   "display_phone_number": "595981000000",
                   "phone_number_id": "TU_PHONE_NUMBER_ID"
                 },
                 "contacts": [
                   {
                     "wa_id": "595981000001",
                     "profile": { "name": "Cliente Prueba" }
                   }
                 ],
                 "messages": [
                   {
                     "id": "wamid.synthetic.ai.0001",
                     "from": "595981000001",
                     "timestamp": "1763890000",
                     "type": "text",
                     "text": { "body": "Hola Puntocode, necesito una landing page para mi empresa" }
                   }
                 ]
               }
             }
           ]
         }
       ]
     }
     ```
3. **Verificar la respuesta generada por la IA:**
   - El `POST` responde `200 {"received":true}` de inmediato.
   - ~1 segundo después, el worker procesa el evento. Consultá `GET {{baseUrl}}/admin/sessions` (con header `x-api-key: {{ADMIN_API_KEY}}`) para ver en `messages` el turno del usuario, la respuesta generada por OpenRouter, `profileContext.fields` extraídos y el `status` / `handoffReason` de la sesión.
   - Si querés resetear la sesión para volver a probar: `POST {{baseUrl}}/admin/sessions/{{sessionId}}/reset` (con `x-api-key`).
