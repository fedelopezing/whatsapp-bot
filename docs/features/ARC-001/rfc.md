# RFC · ARC-001 Refactor Hexagonal de Módulos y Enforcement de Fronteras

**Estado** · Implementado y verificado

**PRD / Constitución** · [CONSTITUTION.md](../../../CONSTITUTION.md) (secciones 1 a 17)

## 1. Visión y fases de implementación

Migrar `src/tenants` y `src/whatsapp` desde una estructura plana acoplada a TypeORM/NestJS hacia la **Arquitectura Hexagonal Pragmática por Módulo** definida en [CONSTITUTION.md](../../../CONSTITUTION.md), incorporando utilidades reutilizables en `src/common` y por módulo (`*-exception.util.ts`, `*-swagger.decorators.ts`), DTOs de salida explícitos sin secretos, y verificación automática de fronteras arquitectónicas y contratos OpenAPI en `npm run verify`.

### Fases
- **Fase 0:** Registro de `ARC-001` en `feature_list.json` y redacción de este RFC.
- **Fase 1:** Utilidades transversales en `src/common` (`DomainError`, `text.util.ts`, `env.util.ts`, `ErrorResponseDto`, `common-swagger.decorators.ts`).
- **Fase 2:** Refactor hexagonal completo de `src/tenants` (`domain/`, `application/`, `infrastructure/http/`, `infrastructure/persistence/`).
- **Fase 3:** Refactor hexagonal completo de `src/whatsapp` (`domain/`, `application/`, `infrastructure/http/`, `infrastructure/persistence/`, `infrastructure/providers/`).
- **Fase 4:** Actualización de `src/database/database-options.ts`, test automático de fronteras (`src/architecture/hexagonal-boundaries.spec.ts`) y contrato OpenAPI (`src/swagger/openapi-contract.spec.ts`).

## 2. Estructura del módulo

```text
src/
├── main.ts
├── app.module.ts
├── common/
│   ├── errors/domain.error.ts
│   ├── guards/admin-api-key.guard.ts
│   ├── swagger/
│   │   ├── common-swagger.decorators.ts
│   │   └── error-response.dto.ts
│   └── utils/
│       ├── env.util.ts
│       └── text.util.ts
├── tenants/
│   ├── domain/
│   │   ├── constants/default-puntocode-random.seed.ts
│   │   ├── errors/tenant.errors.ts
│   │   ├── models/tenant.model.ts
│   │   └── ports/tenant-repository.port.ts
│   ├── application/
│   │   └── tenants.service.ts
│   ├── infrastructure/
│   │   ├── http/
│   │   │   ├── decorators/tenants-swagger.decorators.ts
│   │   │   ├── dto/{create-tenant,update-tenant,tenant-response}.dto.ts
│   │   │   ├── utils/tenant-exception.util.ts
│   │   │   └── tenants.controller.ts
│   │   └── persistence/
│   │       ├── tenant.mapper.ts
│   │       ├── typeorm-tenant.repository.ts
│   │       └── whatsapp-tenant.orm-entity.ts
│   └── tenants.module.ts
└── whatsapp/
    ├── domain/
    │   ├── errors/whatsapp.errors.ts
    │   ├── models/{whatsapp-inbound,whatsapp-outbound-effect,whatsapp-session,whatsapp-tenant-config}.model.ts
    │   ├── ports/{ai-provider,cloud-api,inbound-event-repository,notification,session-repository,tenant-lookup}.port.ts
    │   └── services/{whatsapp-profile-qualification,whatsapp-router,whatsapp-webhook-payload}.domain.ts
    ├── application/
    │   ├── whatsapp-bot.service.ts
    │   └── whatsapp-inbound.service.ts
    ├── infrastructure/
    │   ├── http/
    │   │   ├── decorators/{whatsapp-admin,whatsapp-webhook}-swagger.decorators.ts
    │   │   ├── dto/{list-sessions-query,whatsapp-session-response,whatsapp-webhook}.dto.ts
    │   │   ├── utils/{whatsapp-exception,whatsapp-signature}.util.ts
    │   │   ├── whatsapp-admin.controller.ts
    │   │   └── whatsapp-webhook.controller.ts
    │   ├── persistence/
    │   │   ├── typeorm-whatsapp-inbound-event.repository.ts
    │   │   ├── typeorm-whatsapp-session.repository.ts
    │   │   ├── whatsapp-inbound-event.mapper.ts
    │   │   ├── whatsapp-inbound-event.orm-entity.ts
    │   │   ├── whatsapp-outbound-effect.orm-entity.ts
    │   │   ├── whatsapp-session.mapper.ts
    │   │   └── whatsapp-session.orm-entity.ts
    │   └── providers/
    │       ├── utils/provider-error.util.ts
    │       ├── handoff-notification.adapter.ts
    │       ├── meta-cloud-api.adapter.ts
    │       ├── openrouter-ai.adapter.ts
    │       └── tenants-lookup.adapter.ts
    └── whatsapp.module.ts
```

## 3. Modelo de datos y estados

Sin cambios de esquema ni migraciones nuevas. Las entidades `*.orm-entity.ts` conservan tablas, columnas, índices, claves únicas y restricciones existentes (`whatsapp_tenants`, `whatsapp_sessions`, `whatsapp_inbound_events`, `whatsapp_outbound_effects`).

## 4. Contratos de API

| Método | Ruta | Autenticación y alcance | Entrada | Salida y errores |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/admin/tenants` | `x-api-key` | - | `200 TenantResponseDto[]`, `401` |
| `GET` | `/api/v1/admin/tenants/:id` | `x-api-key` | `:id` UUID | `200 TenantResponseDto`, `401`, `404` |
| `POST` | `/api/v1/admin/tenants` | `x-api-key` | `CreateTenantDto` | `201 TenantResponseDto`, `400`, `401`, `409` |
| `PATCH` | `/api/v1/admin/tenants/:id` | `x-api-key` | `:id` UUID + `UpdateTenantDto` | `200 TenantResponseDto`, `400`, `401`, `404`, `409` |
| `GET` | `/api/v1/admin/sessions` | `x-api-key` | `tenantId?`, `limit?` (`ListSessionsQueryDto`) | `200 WhatsappSessionResponseDto[]`, `400`, `401` |
| `POST` | `/api/v1/admin/sessions/:sessionId/reset` | `x-api-key` | `:sessionId` UUID | `200 WhatsappSessionResponseDto`, `401`, `404` |
| `GET` | `/api/v1/whatsapp/webhook` | `hub.verify_token` | `hub.mode`, `hub.verify_token`, `hub.challenge` | `200 text/plain`, `403` |
| `POST` | `/api/v1/whatsapp/webhook` | `X-Hub-Signature-256` HMAC | `WhatsappWebhookDto` (`unknown` validado) | `200 {"received":true}`, `400`, `403`, `503` |

## 5. Eventos y efectos externos

Se mantienen los contratos idempotentes actuales (`onConflict` en `whatsapp_inbound_events`, envíos simulados en ausencia de credenciales y adaptadores aislados para Meta Graph, OpenRouter y Resend).

## 6. Decisiones abiertas, despliegue y recuperación

- **Despliegue:** Cero impacto en PostgreSQL al conservar nombres de tablas/columnas.
- **Seguridad:** `TenantResponseDto` reemplaza la entidad cruda para omitir `whatsappAccessToken` y `aiApiKey`, exponiendo `hasWhatsappAccessToken` y `hasAiApiKey`.

## 7. Plan de implementación atómico y DoD

### Fase 1 · Base transversal (`src/common`)
- [x] **T-1.1** · `senior_backend` · Crear `DomainError`, `text.util.ts`, `env.util.ts`, `ErrorResponseDto` y `common-swagger.decorators.ts`.
- [x] **QA-1.1** · `qa_engineer` · `npm run typecheck` compila sin errores.
  - **Preparación** · Código base limpio tras Fase 1.
  - **Acción** · Ejecutar `npm run typecheck`.
  - **Resultado esperado** · Código de salida 0.
  - **Resultado y evidencia** · 2026-11-23: `npm run verify` (`tsc --noEmit`) finalizó con código 0.

### Fase 2 · Módulo `tenants` hexagonal
- [x] **T-2.1** · `senior_backend` · Migrar `src/tenants` a `domain/`, `application/`, `infrastructure/` con `TenantResponseDto` y `tenant-exception.util.ts`.
- [x] **QA-2.1** · `qa_engineer` · Specs unitarios de `tenants.service.spec.ts` y `tenants.controller.spec.ts` pasan.
  - **Preparación** · Repositorio en memoria / mock de `TenantRepositoryPort`.
  - **Acción** · Ejecutar `npm test -- --runInBand --runTestsByPath src/tenants/application/tenants.service.spec.ts src/tenants/infrastructure/http/tenants.controller.spec.ts`.
  - **Resultado esperado** · Todas las pruebas pasan sin DB real.
  - **Resultado y evidencia** · 2026-11-23: 2 suites, 10 pruebas aprobadas.

### Fase 3 · Módulo `whatsapp` hexagonal
- [x] **T-3.1** · `senior_backend` · Migrar `src/whatsapp` a `domain/`, `application/`, `infrastructure/` aislando `tenants` vía `WhatsappTenantLookupPort` + `TenantsLookupAdapter`.
- [x] **QA-3.1** · `qa_engineer` · Todas las suites de `whatsapp` pasan con puertos simulados.
  - **Preparación** · Puertos mockeados en Jest.
  - **Acción** · Ejecutar `npm test -- --runInBand src/whatsapp`.
  - **Resultado esperado** · Todas las pruebas pasan sin llamadas reales a Meta/OpenRouter/Resend.
  - **Resultado y evidencia** · 2026-11-23: 8 suites de `whatsapp` aprobadas dentro de `npm run verify`.

### Fase 4 · Fronteras arquitectónicas, Swagger y verificación integral
- [x] **T-4.1** · `senior_backend` · Actualizar `src/database/database-options.ts`, crear `src/architecture/hexagonal-boundaries.spec.ts` y `src/swagger/openapi-contract.spec.ts`.
- [x] **QA-4.1** · `qa_engineer` · Ejecutar `npm run verify` y validar contratos OpenAPI en `openapi-contract.spec.ts`.
  - **Preparación** · Refactor completo en `src/`.
  - **Acción** · Ejecutar `npm run verify`.
  - **Resultado esperado** · `typecheck`, `jest --runInBand` (incluyendo fronteras y OpenAPI) y `build` finalizan con código 0.
  - **Resultado y evidencia** · 2026-11-23: `npm run verify` finalizó con código 0. 12 suites aprobadas, 57 pruebas aprobadas, `nest build` exitoso.
