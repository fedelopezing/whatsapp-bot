# Relevo de sesión

## Current Objective

`BOT-002` y `BOT-003` completados y verificados con `npm run verify` (13 suites, 73 pruebas). El bot piloto ahora recupera respuestas breves mediante `json_schema` + reintento acotado y redacta respuestas naturales con `profile.systemPrompt` guiado por la directiva de dominio (`Opción A`), manteniendo fallback determinístico seguro.

## Files

- `src/whatsapp/domain/ports/ai-provider.port.ts` — Nuevo contrato `generateGuidedReply` y `GuidedReplyResult`.
- `src/whatsapp/domain/services/whatsapp-profile-qualification.domain.ts` — `qualificationJsonSchema`, `buildPilotTurnDirective` y `buildDeterministicPilotReply`.
- `src/whatsapp/infrastructure/providers/openrouter-ai.adapter.ts` — Recuperación de `extractQualification` (`BOT-002`) e implementación de `generateGuidedReply` (`BOT-003`).
- `src/whatsapp/application/whatsapp-bot.service.ts` — Integración híbrida en `qualifyPilotTurn`.
- `src/tenants/domain/constants/default-puntocode-random.seed.ts` — Prompts piloto pulidos para WhatsApp.
- `docs/features/BOT-002/rfc.md`, `docs/features/BOT-003/prd.md`, `docs/features/BOT-003/rfc.md` — Documentación y DoD actualizados.

## Blockers

Para el ensayo piloto (`BOT-001` Fase 4) siguen pendientes: confirmar el `phone_number_id` definitivo en Meta y los destinatarios de aviso finales. En una base PostgreSQL ya sembrada, si se desea aplicar los `systemPrompt` nuevos sin re-sembrar, actualizar el tenant vía `PATCH /api/v1/admin/tenants/:id`.

## Recommended Next Step

Resetear la sesión de prueba (`POST /api/v1/admin/sessions/:sessionId/reset`), levantar el servidor (`npm run start:dev`) y probar por WhatsApp la secuencia `"Hola"` → `"Juan perez"` → consulta comercial → cierre.
