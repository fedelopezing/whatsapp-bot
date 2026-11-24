# Resumen Ejecutivo · Módulo `whatsapp`

## 1. Propósito del módulo

El módulo `src/whatsapp` recibe los eventos de **Meta WhatsApp Cloud API**, valida su autenticidad, persiste las entradas de forma idempotente, enruta cada mensaje al perfil comercial correspondiente y administra el ciclo de vida de la conversación hasta la derivación a un asesor humano (`HUMAN_HANDOFF`) y las notificaciones por correo/WhatsApp.

---

## 2. Arquitectura Hexagonal del módulo

| Capa | Ubicación | Responsabilidad |
| --- | --- | --- |
| **Domain** | `src/whatsapp/domain/` | Modelos (`WhatsappSession`, `WhatsappTenantConfig`, `NormalizedInboundEvent`), errores (`SessionNotFoundError`, `InvalidWebhookEnvelopeError`, `InvalidWebhookSignatureError`, etc.), 6 puertos (`WhatsappTenantLookupPort`, `WhatsappSessionRepositoryPort`, `WhatsappInboundEventRepositoryPort`, `WhatsappCloudApiPort`, `WhatsappAiProviderPort`, `WhatsappNotificationPort`) y lógica pura (`WhatsappRouterDomain`, `whatsapp-profile-qualification.domain.ts`, `whatsapp-webhook-payload.domain.ts`). |
| **Application** | `src/whatsapp/application/` | `WhatsappInboundService` (admisión, deduplicación y persistencia en `whatsapp_inbound_events`) y `WhatsappBotService` (orquestación de sesión, enrutamiento, IA, envío y handoff). |
| **Infrastructure · HTTP** | `src/whatsapp/infrastructure/http/` | `WhatsappWebhookController` (`/api/v1/whatsapp/webhook`), `WhatsappAdminController` (`/api/v1/admin/sessions`), DTOs, verificación HMAC (`whatsapp-signature.util.ts`), Swagger decorators y `whatsapp-exception.util.ts`. |
| **Infrastructure · Persistence** | `src/whatsapp/infrastructure/persistence/` | Entidades ORM (`whatsapp_sessions`, `whatsapp_inbound_events`, `whatsapp_outbound_effects`), mappers y repositorios TypeORM. |
| **Infrastructure · Providers** | `src/whatsapp/infrastructure/providers/` | Adaptadores hacia `TenantsService` (`TenantsLookupAdapter`), Meta Graph (`MetaCloudApiAdapter`), OpenRouter (`OpenRouterAiAdapter`) y Resend + alerta WhatsApp (`HandoffNotificationAdapter`). |

---

## 3. Flujo funcional resumido

1. **Admisión del Webhook (`POST /api/v1/whatsapp/webhook`):**
   - Verifica `X-Hub-Signature-256` (HMAC-SHA256 sobre el cuerpo crudo).
   - Valida el sobre JSON de Meta y extrae mensajes soportados (`text`, `interactive`, `button`, media).
   - Resuelve el `tenantId` por `phone_number_id` vía `WhatsappTenantLookupPort`.
   - Inserta en `whatsapp_inbound_events` con deduplicación por `(tenant_id, provider_message_id)` (`ON CONFLICT DO NOTHING`) y responde `200 {"received":true}`.
2. **Procesamiento de conversación (`WhatsappBotService`):**
   - Identifica la sesión única por `(tenantId, phoneNumber)`.
   - Si la sesión está en `HUMAN_HANDOFF` dentro del `handoffTtlHours` (24h por defecto), archiva el mensaje sin responder automáticamente.
   - Si recibe media o formulario prearmado completo o pedido explícito de humano, ejecuta **handoff inmediato** y dispara alertas.
   - Si el tenant tiene **1 perfil**, responde directo con IA; si tiene **2+ perfiles**, enruta por keywords/botón o envía menú interactivo (con fallback numérico si Meta rechaza los botones).
   - Al completarse la calificación (`[HANDOFF_READY]` o campos requeridos completos), cambia a `HUMAN_HANDOFF` y notifica por Resend y WhatsApp admin.

---

## 4. Guía de pruebas en Postman

- **Base URL local:** `http://localhost:3005/api/v1`
- **Swagger interactivo:** `http://localhost:3005/api/v1/docs`

### 4.1. Verificación de Webhook (`GET` — Handshake de Meta)
- **Método y URL:**
  `GET {{baseUrl}}/whatsapp/webhook?hub.mode=subscribe&hub.verify_token={{WHATSAPP_VERIFY_TOKEN}}&hub.challenge=1234567890`
- **Respuestas:**
  - `200 OK`: devuelve `1234567890` (texto plano).
  - `403 Forbidden`: token o modo inválido.

### 4.2. Recepción de mensaje entrante (`POST` — Webhook con firma HMAC)
- **Método y URL:** `POST {{baseUrl}}/whatsapp/webhook`
- **Headers:**
  - `Content-Type`: `application/json`
  - `X-Hub-Signature-256`: `sha256=<HMAC_HEX_DEL_BODY_CRUDO>`
- **Body (raw JSON de ejemplo sintético):**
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
              "phone_number_id": "1059283749283"
            },
            "contacts": [
              {
                "wa_id": "595981000001",
                "profile": { "name": "Cliente Prueba" }
              }
            ],
            "messages": [
              {
                "id": "wamid.synthetic.0001",
                "from": "595981000001",
                "timestamp": "1763890000",
                "type": "text",
                "text": { "body": "Hola" }
              }
            ]
          }
        }
      ]
    }
  ]
}
```
- **Pre-request Script para Postman** (calcula `X-Hub-Signature-256` automáticamente usando la variable `WHATSAPP_APP_SECRET`):
```javascript
const secret = pm.environment.get('WHATSAPP_APP_SECRET') || pm.collectionVariables.get('WHATSAPP_APP_SECRET');
const rawBody = pm.request.body.raw;
const hash = CryptoJS.HmacSHA256(rawBody, secret).toString(CryptoJS.enc.Hex);
pm.request.headers.upsert({ key: 'X-Hub-Signature-256', value: 'sha256=' + hash });
```
- **Respuestas:** `200 OK` (`{"received":true}`), `400 Bad Request` (sobre inválido), `403 Forbidden` (firma inválida), `503 Service Unavailable` (`WHATSAPP_APP_SECRET` faltante o base de datos no disponible).

### 4.3. Listar sesiones recientes (`GET` Admin)
- **Método y URL:** `GET {{baseUrl}}/admin/sessions?limit=50` *(opcional: `&tenantId={{tenantId}}`)*
- **Header obligatorio:** `x-api-key: {{ADMIN_API_KEY}}`
- **Respuestas:** `200 OK` (`WhatsappSessionResponseDto[]`), `400 Bad Request` (query inválida), `401 Unauthorized`.

### 4.4. Reactivar manualmente una sesión en `HUMAN_HANDOFF` (`POST` Admin)
- **Método y URL:** `POST {{baseUrl}}/admin/sessions/{{sessionId}}/reset`
- **Header obligatorio:** `x-api-key: {{ADMIN_API_KEY}}`
- **Respuestas:** `200 OK` (sesión devuelta a `ACTIVE_BOT`), `401 Unauthorized`, `404 Not Found`.
