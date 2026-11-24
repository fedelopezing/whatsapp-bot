# Puntocode WhatsApp AI Bot Engine (Multi-Tenant)

Motor centralizado en **NestJS + PostgreSQL (TypeORM) + WhatsApp Cloud API + OpenRouter + Resend** diseñado para operar múltiples negocios (Tenants) desde un único despliegue, sin clonar repositorios por cliente.

## Arquitectura Multi-Tenant & Multi-Perfil

Cada cliente (Tenant) se identifica automáticamente por el `phone_number_id` que Meta envía en cada evento del webhook (`POST /api/v1/whatsapp/webhook`):

- **Cliente Estándar (1 perfil IA en `profiles`):** Cualquier saludo (`"Hola"`, `"Info"`) entra directo al *System Prompt* de su negocio y conversa con la IA sin mostrar botones de menú.
- **Cliente Multi-Marca o Multi-Área (2+ perfiles en `profiles`, ej. `Puntocode + RANDOM`):**
  - Enlaces `wa.me` o keywords del mensaje seleccionan el perfil correspondiente de inmediato.
  - Formularios prearmados completos pasan directo a `HUMAN_HANDOFF` enviando la alerta.
  - Saludos genéricos (`"Hola"`, `"Buenas"`) envían botones interactivos de WhatsApp Cloud API (sin consumir tokens de IA) y luego activan la IA del perfil elegido.

## Inicio Rápido

Para desarrollar con los perfiles de [.codex/agents/](.codex/agents/), abrí un chat de Codex en esta carpeta. Podés pedirle «Usá el arnés para diseñar e implementar [funcionalidad]» o «Usá `bug_fixer` para investigar [síntoma]». El flujo, las skills y las instrucciones para retomar trabajo están en [AGENTS.md](AGENTS.md).

`product_analyst` define el PRD. Antes de implementar, `tech_lead` redacta el RFC técnico con tareas por fase. QA registra cada prueba en el DoD del RFC. [Plantilla del RFC](docs/templates/rfc.md)

Instalá las dependencias con `npm ci` y ejecutá `npm run verify` antes de abrir un PR. GitHub Actions ejecuta los mismos controles en `main` y `develop`.

| Comando | Control |
| --- | --- |
| `npm run format:check` | Verifica el formato con Prettier. |
| `npm run format` | Aplica el formato. |
| `npm run lint` | Ejecuta ESLint y falla ante errores o advertencias. |
| `npm run lint:fix` | Aplica las correcciones automáticas de ESLint. |
| `npm run verify` | Verifica formato, lint, tipos, build y Jest con cobertura. |

1. Copiar `.env.example` a `.env` y completar credenciales (`DB_*`, `ADMIN_API_KEY`, `WHATSAPP_*`, `OPENROUTER_API_KEY`, `RESEND_API_KEY`). Para el POST del webhook, configurá `WHATSAPP_APP_SECRET` con el App Secret de Meta. El GET de verificación usa `WHATSAPP_VERIFY_TOKEN`.
2. Crear la base de datos PostgreSQL (`puntocode_whatsapp_bot`).
3. Instalar dependencias y levantar:

```bash
npm install
npm run migration:run
npm run start:dev
```

Al iniciar con un `WHATSAPP_PHONE_NUMBER_ID` válido, `TenantsService` crea el tenant `puntocode-random` con los perfiles de **Puntocode** y **RANDOM | Premium 3D Prints**. Para una base existente, respaldá el esquema y los datos antes de migrar. La primera migración valida los requisitos del esquema anterior y conserva las conversaciones. La sincronización automática de TypeORM está desactivada.

El webhook autenticado guarda las entradas en PostgreSQL como pendientes. El despacho desde esa bandeja pertenece a la fase 3 del [RFC de BOT-001](docs/features/BOT-001/rfc.md).

## Endpoints Principales

- `GET /api/v1/docs` — Documentación interactiva Swagger.
- `GET /api/v1/whatsapp/webhook` — Verificación del webhook en Meta Developers (`hub.verify_token`).
- `POST /api/v1/whatsapp/webhook` — Recepción de mensajes entrantes de WhatsApp Cloud API.
- `GET /api/v1/admin/tenants` *(header `x-api-key`)* — Listar clientes configurados.
- `POST /api/v1/admin/tenants` *(header `x-api-key`)* — Dar de alta un nuevo cliente sin tocar código.
- `PATCH /api/v1/admin/tenants/:id` *(header `x-api-key`)* — Editar prompts, modelos o notificaciones de un cliente.
- `GET /api/v1/admin/sessions` *(header `x-api-key`)* — Ver conversaciones recientes.
- `POST /api/v1/admin/sessions/:sessionId/reset` *(header `x-api-key`)* — Reactivar el bot antes de cumplirse el TTL de 24h en `HUMAN_HANDOFF`.

## Ejemplo: Dar de alta un nuevo cliente (1 perfil) en 1 POST

```bash
curl -X POST http://localhost:3005/api/v1/admin/tenants \
  -H "Content-Type: application/json" \
  -H "x-api-key: <TU_ADMIN_API_KEY>" \
  -d '{
    "slug": "clinica-sonrisa",
    "name": "Clínica Sonrisa",
    "phoneNumberId": "1059283749283",
    "displayPhoneNumber": "595981222333",
    "aiModel": "openrouter/free",
    "handoffTtlHours": 24,
    "notificationEmails": ["turnos@clinicasonrisa.com.py"],
    "notificationWhatsapp": "595981999888",
    "profiles": [
      {
        "id": "turnos",
        "name": "Clínica Sonrisa",
        "buttonTitle": "Agendar turno",
        "isDefault": true,
        "explicitKeywords": [],
        "domainKeywords": [],
        "initialGreeting": "¡Hola! Bienvenido a Clínica Sonrisa.",
        "systemPrompt": "Sos el asistente de Clínica Sonrisa en Asunción. Respondé consultas y pedí nombre completo, motivo de consulta y horario preferido. Al tener los 3 datos agregá [HANDOFF_READY]."
      }
    ]
  }'
```
