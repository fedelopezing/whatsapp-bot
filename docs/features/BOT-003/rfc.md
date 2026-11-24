# RFC · BOT-003 · Redacción conversacional híbrida (Opción A)

**Estado** · Completado (verificado con `npm run verify`).  
**PRD de referencia** · [BOT-003 PRD](prd.md), [BOT-001 PRD](../BOT-001/prd.md) (AC-2, AC-3, AC-4), [BOT-002 RFC](../BOT-002/rfc.md).

## 1. Visión y arquitectura seleccionada (Opción A)

El turno conversacional de un perfil piloto (`puntocode` o `random`) se divide en dos pasos secuenciales con responsabilidades estrictas:

1. **Extracción estructurada (`extractQualification`, BOT-002):** OpenRouter extrae únicamente un objeto JSON con los campos del perfil (`json_schema` estricto cuando el proveedor lo soporta, `max_tokens: 1024`, hasta 2 intentos acotados por timeout). El dominio valida las citas contra el historial (`mergeQualification`), determina qué falta (`missingQualification`) y resuelve respuestas comerciales autorizadas (`commercialAnswer`).
2. **Redacción natural guiada (`generateGuidedReply`, BOT-003):** El dominio construye una directiva de turno (`buildPilotTurnDirective`) y llama a OpenRouter con `profile.systemPrompt` + directiva de turno + historial reciente del perfil. Si esta segunda llamada falla o devuelve vacío, el dominio genera un fallback determinístico amable (`buildDeterministicPilotReply`) sin perder el estado ni derivar por error.

```text
Mensaje -> extractQualification (BOT-002) -> Dominio valida y arma directiva -> generateGuidedReply (BOT-003) -> Envío WhatsApp
                 |                                                                     |
                 +--> fallo persistente: handoff ai_unavailable                        +--> fallo: fallback determinístico amable
```

## 2. Estructura del módulo

| Archivo bajo `src/` | Responsabilidad |
| --- | --- |
| `whatsapp/domain/ports/ai-provider.port.ts` | Agregar `GuidedReplyResult` y `generateGuidedReply(tenant, profile, history, directive)`. |
| `whatsapp/domain/services/whatsapp-profile-qualification.domain.ts` | `buildPilotTurnDirective(...)` y `buildDeterministicPilotReply(...)`. |
| `whatsapp/infrastructure/providers/openrouter-ai.adapter.ts` | Implementar `generateGuidedReply` con timeout acotado (9 s) y `maxRetries: 0`, sin forzar `handoffReady: true` ante fallo. |
| `whatsapp/application/whatsapp-bot.service.ts` | Integrar `generateGuidedReply` en `qualifyPilotTurn` con fallback determinístico y verificación de aclaración de RANDOM en primer turno. |
| `tenants/domain/constants/default-puntocode-random.seed.ts` | Pulir `PUNTOCODE_PROFILE.systemPrompt` y `RANDOM_PROFILE.systemPrompt` para el flujo híbrido. |

## 3. Modelo de datos y contratos

- No hay cambios de esquema, tablas, migraciones ni endpoints HTTP.
- `GuidedReplyResult`: `{ available: true; replyText: string } | { available: false }`.
- `generateGuidedReply` limpia `[HANDOFF_READY]` si el modelo llegara a incluirlo, porque la decisión de derivar por calificación completa pertenece exclusivamente al dominio (`ready === true`).
- En el primer turno de `random`, si la respuesta del LLM omitiera la aclaración `"gestionado por Puntocode"`, el servicio antepone el `leadIn` obligatorio para preservar el contrato de marca.

## 4. Presupuesto de tiempo y resiliencia

- El lease del worker de bandeja es de 90 s (`WhatsappInboxWorkerService`).
- `extractQualification` (máximo 2 intentos de hasta 30 s = máx. 60 s) + `generateGuidedReply` (1 intento de hasta 20 s) suman como máximo ~80 s en el peor caso, manteniendo margen dentro del lease de 90 s.
- `maxRetries: 0` en el cliente OpenAI evita reintentos ocultos del SDK.

## 5. Plan de implementación atómico y DoD

### Fase 1 · Redacción híbrida y ajuste de prompts piloto

- [x] **T-1.1** · Extender puerto `WhatsappAiProviderPort` y dominio (`buildPilotTurnDirective`, `buildDeterministicPilotReply`).
- [x] **T-1.2** · Implementar `generateGuidedReply` en `OpenRouterAiAdapter` e integrarlo en `WhatsappBotService.qualifyPilotTurn`.
- [x] **T-1.3** · Ajustar `PUNTOCODE_PROFILE.systemPrompt` y `RANDOM_PROFILE.systemPrompt` en `default-puntocode-random.seed.ts`.
- [x] **T-1.4** · Actualizar y ampliar specs unitarios y ejecutar `npm run verify`.

| Paso | Preparación y acción | Resultado esperado | Evidencia |
| --- | --- | --- | --- |
| [x] QA-1.1 · AC-1 | Jest (`whatsapp-bot.service.spec.ts` y dominio). Simular `"Hola"` en Puntocode y RANDOM con `generateGuidedReply` activo. | Se invoca `generateGuidedReply` con `systemPrompt` y directiva de saludo/presentación; RANDOM incluye aclaración de Puntocode. | `whatsapp-bot.service.spec.ts` ("uses guided natural reply on pilot greeting and partial name without premature handoff") + guardrail de `leadIn` en `qualifyPilotTurn`. |
| [x] QA-1.2 · AC-2 | Jest (`whatsapp-profile-qualification.domain.spec.ts` y `whatsapp-bot.service.spec.ts`). Simular respuesta parcial (`"Juan perez"`) y consulta comercial. | La directiva incluye los datos confirmados, las reglas autorizadas de `commercialAnswer` (sin inventar cifras) y solo 1-2 preguntas faltantes. | `whatsapp-profile-qualification.domain.spec.ts` ("builds a turn directive with confirmed fields, authorized answer and pending questions"). |
| [x] QA-1.3 · AC-3 | Jest (`openrouter-ai.adapter.spec.ts` y `whatsapp-bot.service.spec.ts`). Simular fallo de `generateGuidedReply` tras extracción válida. | Se envía fallback determinístico amable (con saludo en primer turno), se conservan campos y no se deriva por `ai_unavailable`. | `whatsapp-bot.service.spec.ts` ("falls back deterministically without ai_unavailable when generateGuidedReply fails") y `openrouter-ai.adapter.spec.ts`. |
| [x] QA-1.4 · AC-4 | Revisión de `default-puntocode-random.seed.ts` y ejecución de `npm run verify`. | Prompts actualizados con tono paraguayo natural y `npm run verify` aprobado en su totalidad. | `default-puntocode-random.seed.ts` actualizado + `npm run verify` aprobado (13 suites, 73 pruebas). |
