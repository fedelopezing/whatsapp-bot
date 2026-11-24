# Resumen Ejecutivo · Módulo `tenants`

## 1. Propósito del módulo

El módulo `src/tenants` administra el ciclo de vida y la configuración comercial de cada cliente (**Tenant**) dentro de un único despliegue multi-tenant. Cada tenant representa un negocio (o conjunto de marcas bajo un mismo número de WhatsApp Business) identificado unívocamente por su `phoneNumberId` de Meta.

---

## 2. Arquitectura Hexagonal del módulo

| Capa | Ubicación | Responsabilidad |
| --- | --- | --- |
| **Domain** | `src/tenants/domain/` | Modelo puro `Tenant` y `TenantAiProfile`, errores de negocio (`TenantNotFoundError`, `TenantConflictError`, `TenantPersistenceError`), contrato `TenantRepositoryPort` (`TENANT_REPOSITORY`) y seed del piloto (`Puntocode + RANDOM`). |
| **Application** | `src/tenants/application/` | `TenantsService`: fachada pública y casos de uso (`findAll`, `findById`, `create`, `update`, `resolveTenantByPhoneNumberId`, `ensureDefaultTenantSeeded`). Orquesta reglas sin depender de TypeORM ni HTTP. |
| **Infrastructure · HTTP** | `src/tenants/infrastructure/http/` | `TenantsController` (`/api/v1/admin/tenants`), DTOs de entrada (`CreateTenantDto`, `UpdateTenantDto`), DTO de salida seguro (`TenantResponseDto`), decoradores Swagger (`tenants-swagger.decorators.ts`) y traductor de errores (`tenant-exception.util.ts`). |
| **Infrastructure · Persistence** | `src/tenants/infrastructure/persistence/` | `WhatsappTenantOrmEntity` (tabla `whatsapp_tenants`), `TenantMapper` y `TypeOrmTenantRepository`. |

### Reglas clave de negocio y seguridad
- **Auto-seed al arranque:** Si `AUTO_SEED_DEFAULT_TENANT` no es `'false'` y `WHATSAPP_PHONE_NUMBER_ID` es numérico válido, `TenantsService` crea (de forma idempotente) el tenant por defecto `puntocode-random` con los perfiles `puntocode` y `random`.
- **Unicidad:** `slug` y `phoneNumberId` son únicos. Si se intenta crear o actualizar con un valor duplicado, el dominio lanza `TenantConflictError` → HTTP `409 Conflict`.
- **Protección de credenciales:** Todos los endpoints están protegidos por `AdminApiKeyGuard` (`x-api-key`). Las respuestas usan `TenantResponseDto`, que **omite** `whatsappAccessToken` y `aiApiKey` y devuelve únicamente `hasWhatsappAccessToken` y `hasAiApiKey` (`boolean`).

---

## 3. Guía de pruebas en Postman

- **Base URL local:** `http://localhost:3005/api/v1`
- **Header obligatorio en todas las rutas:**
  - `x-api-key`: valor de `ADMIN_API_KEY` configurado en `.env`
  - `Content-Type`: `application/json` (en `POST` y `PATCH`)
- **Swagger interactivo:** `http://localhost:3005/api/v1/docs`

### 3.1. Listar todos los tenants
- **Método y URL:** `GET {{baseUrl}}/admin/tenants`
- **Respuesta esperada (`200 OK`):** Array de `TenantResponseDto`.

### 3.2. Obtener un tenant por UUID
- **Método y URL:** `GET {{baseUrl}}/admin/tenants/{{tenantId}}`
- **Errores posibles:** `400` (UUID inválido), `401` (`x-api-key` inválida), `404` (`TenantNotFoundError`).

### 3.3. Crear un nuevo tenant (`POST`)
- **Método y URL:** `POST {{baseUrl}}/admin/tenants`
- **Body (raw JSON):**
```json
{
  "slug": "clinica-ejemplo",
  "name": "Clínica Ejemplo",
  "phoneNumberId": "1059283749283",
  "displayPhoneNumber": "595981000000",
  "aiModel": "openrouter/free",
  "handoffTtlHours": 24,
  "notificationEmails": ["turnos@ejemplo.test"],
  "notificationWhatsapp": "595981999888",
  "welcomeBody": "¡Hola! Bienvenido a Clínica Ejemplo.",
  "welcomeFooter": "Elegí una opción",
  "profiles": [
    {
      "id": "turnos",
      "name": "Atención y Turnos",
      "buttonTitle": "Agendar turno",
      "isDefault": true,
      "explicitKeywords": ["turnos", "agenda"],
      "domainKeywords": ["consulta", "horario"],
      "initialGreeting": "¡Hola! Contanos en qué especialidad necesitás turno.",
      "systemPrompt": "Sos el asistente de Clínica Ejemplo. Pedí nombre, motivo y horario preferido. Al completar agregá [HANDOFF_READY]."
    }
  ],
  "isActive": true
}
```
- **Respuestas:** `201 Created` (`TenantResponseDto`), `400 Bad Request` (validación DTO), `409 Conflict` (`slug` o `phoneNumberId` duplicado).

### 3.4. Actualizar un tenant (`PATCH`)
- **Método y URL:** `PATCH {{baseUrl}}/admin/tenants/{{tenantId}}`
- **Body (raw JSON, campos parciales):**
```json
{
  "aiModel": "openrouter/free",
  "handoffTtlHours": 12,
  "isActive": true
}
```
- **Respuestas:** `200 OK` (`TenantResponseDto`), `404 Not Found`, `409 Conflict`.
