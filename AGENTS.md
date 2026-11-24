# Arnés de desarrollo de Puntocode

## Startup Workflow

1. Leé `CONSTITUTION.md`, `README.md`, `feature_list.json` y `session-handoff.md`. Consultá `progress.md` para recuperar decisiones o resultados anteriores.
2. **One feature at a time.** El chat principal coordina una tarea autorizada. Si es nueva, agregá una entrada con ID, nombre, descripción, dependencias, criterios observables, responsable, estado y evidencia. Usá `pending`, `in_progress`, `blocked` o `done`. Un bloqueo debe indicar qué impide avanzar.
3. **Scope.** Identificá la entrada real del cambio en `src/tenants`, `src/whatsapp` o `src/common`. Revisá los specs vecinos y el estado del workspace. Antes de implementar, comprobá la línea de base con `npm run verify` o el spec que reproduce el defecto.

## Coordinación

El coordinador asigna a cada agente el ID, objetivo, criterios, contexto, archivos de escritura y verificación esperada. Solo el coordinador edita el tracker, el progreso y el relevo. Dos agentes pueden investigar a la vez. Para editar en paralelo necesitan conjuntos de archivos disjuntos. Cada agente devuelve resultados al coordinador, que integra y verifica la entrega.

| Cuando el pedido requiere | Agente | Entrega |
| --- | --- | --- |
| Definir una funcionalidad | `product_analyst` | PRD en `docs/features/<id>/prd.md` con criterios AC numerados |
| Planificar la implementación | `tech_lead` | RFC en `docs/features/<id>/rfc.md` con contratos, tareas por fase y DoD paso a paso para QA |
| Implementar comportamiento del bot | `senior_backend` | Cambio en los módulos asignados y evidencia por criterio |
| Corregir una regresión | `bug_fixer` | Reproducción, causa, corrección y resultado de la misma prueba |
| Cambiar esquema, consultas o migraciones | `data_engineer` | Cambio compatible, verificación de datos y recuperación |
| Verificar criterios o añadir cobertura | `qa_engineer` | Pruebas del DoD ejecutadas por fase con resultados y evidencia |
| Revisar la entrega | `code_reviewer` | Hallazgos priorizados o conformidad con evidencia |

Antes de implementar una funcionalidad o corrección del bot, asigná a `tech_lead` el RFC con `docs/templates/rfc.md`. Para una funcionalidad nueva, `product_analyst` redacta primero el PRD. Si ya existe el documento de la tarea, actualizalo en su ruta. Para un bug acotado, el RFC puede tener una fase con reproducción, corrección y prueba de regresión. QA ejecuta el DoD de cada fase del RFC y registra sus resultados.

Los perfiles del proyecto están en `.codex/agents/<nombre>.toml`. Asigná el agente por su nombre e incluí el objetivo, los criterios y los archivos asignados. Si el cliente carece de subagentes, leé `developer_instructions` y aplicá el perfil desde el chat principal.

## Skills y contratos del proyecto

La arquitectura, pureza de capas, aislamiento entre módulos, invariantes de seguridad y reglas de enforcement se rigen por `CONSTITUTION.md` (fuente de verdad). Leé `.agents/skills/<nombre>/SKILL.md` según el cambio y abrí las referencias concretas que apliquen.

- **TypeScript y NestJS.** Usá `typescript-best-practices`, `nestjs-best-practices` y `nestjs-patterns`. Validá entradas en los límites y mantené la lógica de negocio en proveedores inyectados.
- **Datos.** Antes de cambiar PostgreSQL usá `supabase-postgres-best-practices`. Para entidades y repositorios sumá `typeorm`, y para cambios de esquema o datos existentes, `database-migrations`. El bot identifica al tenant por `phone_number_id` y la sesión por `tenantId` y `phoneNumber`. En producción TypeORM tiene `synchronize` desactivado.
- **Proveedores.** WhatsApp usa Meta Graph directamente. `integrate-whatsapp` aporta referencias compatibles de Cloud API y ejemplos específicos de Kapso. El cliente de OpenRouter actual usa el paquete `openai`. Consultá `openrouter-typescript-sdk` si el pedido involucra ese SDK y `openrouter-models` si requiere comparar modelos. Conservá el proveedor y las credenciales correspondientes a cada tenant.
- **Pruebas.** Leé la skill global `javascript-typescript-jest` del catálogo de la sesión (instalación habitual en `~/.agents/skills/javascript-typescript-jest/SKILL.md`). Si falta en otro equipo, aplicá estas convenciones locales. Jest descubre `src/**/*.spec.ts`. Usá entradas sintéticas, esperá las promesas, aislá servicios externos y restaurá mocks y relojes. La validación local se ejecuta sin mensajes ni correos reales.
- **Datos sensibles.** Para documentar configuración consultá `.env.example`. Usá identificadores y conversaciones ficticios en specs, PRD, RFC, logs de verificación y relevo.

## Verification Commands

- Con Node y npm activos y dependencias instaladas, ejecutá `npm run verify` desde la raíz (PowerShell, CMD o shell POSIX). En Bash también podés usar `bash init.sh`.
- Instalá con `npm ci`. La puerta ejecuta formato, lint, tipos, build y Jest con cobertura. Se detiene ante el primer fallo.
- Usá `npm run format` para normalizar TypeScript y `npm run lint:fix` para aplicar las correcciones automáticas de ESLint. `npm run format:check` y `npm run lint` solo verifican. GitHub Actions repite los controles en pushes y PR dirigidos a `main` o `develop`.
- Para iterar sobre un caso, ejecutá por ejemplo `npm test -- --runInBand --runTestsByPath src/whatsapp/services/whatsapp-router.service.spec.ts`. Para medir cobertura usá `npm run test:cov -- --runInBand`.

## Definition of Done

- Cada fase del RFC tiene tareas marcables con responsable y dependencias, y pasos de prueba marcables con AC, entorno, datos, acción, resultado esperado y evidencia. Cada AC tiene al menos una prueba vinculada.
- QA marca un paso tras comprobar el resultado esperado y registrar evidencia. Si falla o queda bloqueado, deja la casilla abierta y registra el motivo y la prueba que queda pendiente. El coordinador cierra la fase cuando todas sus tareas y pruebas requeridas están completas.
- Se cumplen los criterios de la tarea y cada uno tiene evidencia localizable. Para código, corré `npm run verify` después de la última corrección. Si el contrato exige integración real, registrá su prueba en un entorno de prueba adecuado.
- Resolvé los hallazgos que invaliden un criterio. Una verificación requerida que falta o falla mantiene el trabajo abierto. Para un pedido exclusivamente documental, verificá el contenido, las rutas y la trazabilidad.

## End of Session

- Actualizá `feature_list.json` con el estado y la evidencia. Agregá a `progress.md` fecha, ID, decisiones y comandos con resultados. Reemplazá el resumen de `session-handoff.md` con los archivos relevantes, bloqueos y el primer paso concreto para retomar.
- **Next steps.** Cuando no haya una tarea pendiente, esperá el siguiente pedido del usuario.
