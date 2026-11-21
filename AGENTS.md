# Arnés de desarrollo de Puntocode

## Startup Workflow

1. Leé `README.md`, `feature_list.json` y `session-handoff.md`. Consultá `progress.md` para recuperar decisiones o resultados anteriores.
2. **One feature at a time.** El chat principal coordina una tarea autorizada. Si es nueva, agregá una entrada con ID, nombre, descripción, dependencias, criterios observables, responsable, estado y evidencia. Usá `pending`, `in_progress`, `blocked` o `done`. Un bloqueo debe indicar qué impide avanzar.
3. **Scope.** Identificá la entrada real del cambio en `src/tenants`, `src/whatsapp` o `src/common`. Revisá los specs vecinos y el estado del workspace. Antes de implementar, comprobá la línea de base con `npm run verify` o el spec que reproduce el defecto.

## Coordinación

El coordinador asigna a cada agente el ID, objetivo, criterios, contexto, archivos de escritura y verificación esperada. Solo el coordinador edita el tracker, el progreso y el relevo. Dos agentes pueden investigar a la vez. Para editar en paralelo necesitan conjuntos de archivos disjuntos. Cada agente devuelve resultados al coordinador, que integra y verifica la entrega.

| Cuando el pedido requiere | Agente | Entrega |
| --- | --- | --- |
| Definir una funcionalidad | `product_analyst` | PRD en `docs/features/<id>/prd.md` con criterios AC numerados |
| Decidir contratos, arquitectura o persistencia | `tech_lead` | RFC en `docs/features/<id>/rfc.md` con decisiones, responsables y pruebas |
| Implementar comportamiento del bot | `senior_backend` | Cambio en los módulos asignados y evidencia por criterio |
| Corregir una regresión | `bug_fixer` | Reproducción, causa, corrección y resultado de la misma prueba |
| Cambiar esquema, consultas o migraciones | `data_engineer` | Cambio compatible, verificación de datos y recuperación |
| Verificar criterios o añadir cobertura | `qa_engineer` | Specs Jest, resultados y límites de la prueba |
| Revisar la entrega | `code_reviewer` | Hallazgos priorizados o conformidad con evidencia |

Para una funcionalidad con decisiones de producto y arquitectura, pasá del PRD al RFC, luego a implementación, QA y revisión. Para un bug con resultado esperado conocido, andá directo a reproducción y corrección. Usá las plantillas de `docs/templates` cuando corresponda. Si el cliente carece de subagentes, el chat principal puede seguir los mismos perfiles de `.codex/agents` en secuencia.

## Skills y contratos del proyecto

Leé `.agents/skills/<nombre>/SKILL.md` según el cambio. Abrí las referencias concretas que apliquen.

- **TypeScript y NestJS.** Usá `typescript-best-practices`, `nestjs-best-practices` y `nestjs-patterns`. Validá entradas en los límites y mantené la lógica de negocio en proveedores inyectados.
- **Datos.** Antes de cambiar PostgreSQL usá `supabase-postgres-best-practices`. Para entidades y repositorios sumá `typeorm`, y para cambios de esquema o datos existentes, `database-migrations`. El bot identifica al tenant por `phone_number_id` y la sesión por `tenantId` y `phoneNumber`. En producción TypeORM tiene `synchronize` desactivado.
- **Proveedores.** WhatsApp usa Meta Graph directamente. `integrate-whatsapp` aporta referencias compatibles de Cloud API y ejemplos específicos de Kapso. El cliente de OpenRouter actual usa el paquete `openai`. Consultá `openrouter-typescript-sdk` si el pedido involucra ese SDK y `openrouter-models` si requiere comparar modelos. Conservá el proveedor y las credenciales correspondientes a cada tenant.
- **Pruebas.** Leé la skill global `javascript-typescript-jest` del catálogo de la sesión (instalación habitual en `~/.agents/skills/javascript-typescript-jest/SKILL.md`). Si falta en otro equipo, aplicá estas convenciones locales. Jest descubre `src/**/*.spec.ts`. Usá entradas sintéticas, esperá las promesas, aislá servicios externos y restaurá mocks y relojes. La validación local se ejecuta sin mensajes ni correos reales.
- **Datos sensibles.** Para documentar configuración consultá `.env.example`. Usá identificadores y conversaciones ficticios en specs, PRD, RFC, logs de verificación y relevo.

## Verification Commands

- Con Node y npm activos y dependencias instaladas, ejecutá `npm run verify` desde la raíz (PowerShell, CMD o shell POSIX). En Bash también podés usar `bash init.sh`.
- La puerta ejecuta en orden `npm run typecheck`, `npm test -- --runInBand` y `npm run build`. Se detiene ante el primer error. En una instalación nueva, revisá primero la dependencia local `file:../../Astro/puntocode` declarada en `package.json` y usá `npm ci`.
- Para iterar sobre un caso, ejecutá por ejemplo `npm test -- --runInBand --runTestsByPath src/whatsapp/services/whatsapp-router.service.spec.ts`. Para medir cobertura usá `npm run test:cov -- --runInBand`.

## Definition of Done

- Se cumplen los criterios de la tarea y cada uno tiene evidencia localizable. Para código, corré `npm run verify` después de la última corrección. Si el contrato exige integración real, registrá su prueba en un entorno de prueba adecuado.
- Resolvé los hallazgos que invaliden un criterio. Una verificación requerida que falta o falla mantiene el trabajo abierto. Para un pedido exclusivamente documental, verificá el contenido, las rutas y la trazabilidad.

## End of Session

- Actualizá `feature_list.json` con el estado y la evidencia. Agregá a `progress.md` fecha, ID, decisiones y comandos con resultados. Reemplazá el resumen de `session-handoff.md` con los archivos relevantes, bloqueos y el primer paso concreto para retomar.
- **Next steps.** Cuando no haya una tarea pendiente, esperá el siguiente pedido del usuario.
