# Historial de trabajo

## 2026-12-01 · MKT-003 · Precios iniciales para clínicas

- Se propuso cobrar el abono desde la activación y conservar el precio de alta de Gs 1.000.000 con Gs 500.000 iniciales y dos cuotas de Gs 250.000. Los abonos de prueba son Gs 250.000 y Gs 300.000. [Plan de precios](founder/pricing.md)
- Se revisaron precios públicos, el cambio del BCP y las reglas de facturación del canal. Se ejecutó la función unitaria de `founder-cfo` con dos precios y dos estimaciones de OpenRouter. Se verificaron los calendarios, las rutas y el JSON. Los costos faltantes y la ausencia del panel quedaron registrados. [Supuestos](founder/numbers.json) · [Curva pendiente](founder/pricing-curve.md)
- El fundador ajustó el alta a Gs 500.000 y mantuvo el abono en Gs 250.000. Se documentó la opción de Gs 200.000 al activar y dos cuotas de Gs 150.000. Google Calendar quedó como complemento futuro de Gs 50.000, limitado inicialmente a registrar turnos confirmados por recepción en un calendario. Se verificaron los cuatro calendarios de cobro y sus totales.

## 2026-12-01 · MKT-002 · Prospectos y competencia para C2

- Se priorizaron ocho prospectos odontológicos de Villa Elisa y Asunción con canales públicos. Se compararon ocho competidores y un sustituto manual. Se separaron referencias por moneda, alcance y costo de alta. [Mapa comercial](founder/competitors.md) · [Datos](founder/competitors.csv)
- El fundador dio por terminada C1. Se registró una meta propuesta para C2 y quedaron pendientes la calificación de las cuentas, las cotizaciones y los pagos. La investigación no acredita demanda pagada.
- Se verificaron estructura del CSV, correspondencia con la tabla, medianas, fuentes, estados del acta y formato mediante PowerShell y `git diff --check`.

## 2026-12-01 · MKT-001 · Junta Founder

- Se prepararon `founder/idea.md` y `founder/board/brief.md` a partir de `docs/product-marketing.md`. El fundador confirmó que el precio de implementación y la mensualidad están por definir.
- Los evaluadores de Oferta, Monopolio y Producto votaron financiar con condiciones, con puntajes de 6, 5 y 6 sobre 10. El acta `founder/board.md` reúne ocho condiciones con evidencia esperada y conserva sus diferencias de criterio.
- Se comprobaron en PowerShell los seis archivos, enlaces locales, votos, promedio de 5,67/10 y trazabilidad de las condiciones. `git diff --check` finalizó con código 0. El alcance fue documental.
- Se actualizó `founder/idea.md` con la operación centralizada confirmada por el fundador, un piloto de texto en un comercio con catálogo como hipótesis y una fase futura de fotos con disponibilidad consultada en inventario. Se contrastó la promesa sobre el canal oficial con la política de WhatsApp Business.
- El fundador eligió clínicas como primer segmento y mencionó spas como alternativa. Se ajustó `founder/idea.md` al alcance de recepción: precios fijos, horarios y solicitudes de turno con confirmación humana. La fase de fotos quedó como ampliación futura para comercios.

## 2026-11-30 · DEP-001 · Workflow de despliegue a Linode (GitHub Actions)

- Se creó `.github/workflows/deploy.yml` replicando el flujo de `vyma_backend` (`push` a `main` y `workflow_dispatch`, compilación NestJS, empaquetado en `deploy/` y despliegue vía `easingthemes/ssh-deploy@v5.1.0` con `rsync`, `npm ci --omit=dev`, migraciones y `pm2 reload/start`), alineado a Node `22.15.1` como `code-quality.yml` y excluyendo `.wwebjs*` al no usar `whatsapp-web.js`.
- Se creó `ecosystem.config.js` en la raíz para ejecutar `dist/main.js` con PM2 en modo `fork` (`instances: 1`) y logs en `logs/err.log` y `logs/out.log`.
- Se agregó `"typeorm:run:prod": "typeorm migration:run -d dist/database/data-source.js"` en `package.json`.
- `npm run verify` finalizó con código 0 (13 suites, 73 pruebas) y se comprobó la existencia de `dist/main.js` y `dist/database/data-source.js`.

## 2026-11-23 · BOT-002 y BOT-003 · Recuperación de extracción y redacción híbrida (Opción A)

- **BOT-002:** `OpenRouterAiAdapter.extractQualification` ahora solicita `response_format` (`json_schema` estricto con fallback automático a prompt ante 400/422), eleva `max_tokens` a `1024`, fija `maxRetries: 0` y ejecuta hasta 2 intentos acotados por timeout de `9000 ms` (terminando de inmediato ante 401/403).
- **BOT-003:** Se implementó la arquitectura híbrida (Dominio decide, IA redacta) mediante `buildPilotTurnDirective` y `buildDeterministicPilotReply` en `whatsapp-profile-qualification.domain.ts`, `generateGuidedReply` en `OpenRouterAiAdapter` (timeout `8000 ms`) y su integración en `WhatsappBotService.qualifyPilotTurn`. Si `generateGuidedReply` falla, responde el fallback determinístico amable sin disparar `ai_unavailable`.
- Se ajustaron `PUNTOCODE_PROFILE.systemPrompt` y `RANDOM_PROFILE.systemPrompt` en `default-puntocode-random.seed.ts` para WhatsApp en español paraguayo natural, conservando los prefijos de catálogo comercial.
- Se corrigió una promesa sin `.catch` en `WhatsappInboxWorkerService` (`no-floating-promises`).
- `npm run verify` finalizó con código 0: `format:check`, `lint`, `typecheck`, `build` y Jest con cobertura (13 suites, 73 pruebas aprobadas).

## 2026-11-23 · BOT-001 · Fase 3 (Worker de bandeja, derivación y avisos)

- Se implementó `WhatsappInboxWorkerService` (`src/whatsapp/application/whatsapp-inbox-worker.service.ts`) conectado a las bandejas persistentes `whatsapp_inbound_events` y `whatsapp_outbound_effects` mediante puertos y repositorios TypeORM (`FOR UPDATE SKIP LOCKED` y leases).
- `WhatsappBotService` registra `handoffReason` explícito (`qualification_completed`, `prefilled_form`, `human_requested`, `media_received:<tipo>`, `ai_unavailable`, `ai_handoff_marker`), respeta el TTL de pausa y lo limpia en `resetSession`.
- `HandoffNotificationAdapter` devuelve `ChannelDeliveryResult` por canal (`sent`, `failed`, `uncertain` ante timeouts ambiguos) y el worker reintenta fallos transitorios con backoff acotado sin duplicar canales exitosos ni reenviar resultados inciertos.
- `npm run typecheck`, `npm run build` y `npm test -- --runInBand` aprobaron (13 suites, 61 pruebas). Quedan pendientes las pruebas de integración en PostgreSQL descartable (`QA-3.1` a `QA-3.3`) y el ensayo piloto (Fase 4).

## 2026-11-23 · HAR-003 · Control de calidad

- Agregados Prettier, ESLint con análisis de tipos y el workflow Code Quality Check. El formato se aplicó en una pasada independiente. ARC-001 resolvió los imports obsoletos detectados durante la comprobación inicial.
- Retirada la dependencia local de Astro del manifiesto y lockfile tras comprobar que carecía de consumidores.
- `npm ci --offline` y `npm run verify` pasaron en una copia aislada con Node 22.23.4. Jest aprobó 57 pruebas en 12 suites y reportó 66,89 % de cobertura de líneas. La comprobación en seco de `npm ci` pasó con el lockfile final.
- Prettier rechazó el archivo temporal mal formateado y ESLint rechazó una promesa sin gestionar. Ambos controles pasaron después de corregir los ejemplos.
- Validada la sintaxis YAML y la paridad de comandos con `verify`. Queda pendiente la primera ejecución de GitHub Actions con Node 22.15.1. Ver el [DoD de HAR-003](docs/features/HAR-003/rfc.md).

## 2026-11-23 · ARC-001 · Refactor hexagonal de módulos y enforcement

- Se migraron `src/tenants` y `src/whatsapp` a la arquitectura hexagonal por módulo definida en `CONSTITUTION.md` (`domain/`, `application/`, `infrastructure/http/`, `infrastructure/persistence/`, `infrastructure/providers/`).
- Se crearon utilidades reutilizables en `src/common` (`DomainError`, `text.util.ts`, `env.util.ts`, `ErrorResponseDto`, `common-swagger.decorators.ts`) y utilidades por módulo (`tenant-exception.util.ts`, `tenants-swagger.decorators.ts`, `whatsapp-exception.util.ts`, `whatsapp-signature.util.ts`, `whatsapp-admin-swagger.decorators.ts`, `whatsapp-webhook-swagger.decorators.ts`, `provider-error.util.ts`).
- `TenantsController` ahora responde con `TenantResponseDto`, omitiendo `whatsappAccessToken` y `aiApiKey` y exponiendo flags booleanos.
- `npm run verify` finalizó con código 0: `tsc --noEmit`, 12 suites / 57 pruebas en Jest (incluyendo `hexagonal-boundaries.spec.ts` y `openapi-contract.spec.ts`) y `nest build`.

## 2026-11-23 · HAR-002 · Constitución de ingeniería

- Se adaptaron las 17 secciones del modelo al backend y se preservaron las reglas hexagonales del proyecto. La sección 15 establece el contrato Swagger obligatorio y los pasos de QA para cambios HTTP.

## BOT-001 · Fase 2

- Se implementó la selección de perfil por texto prellenado, palabras clave y botones. La alternativa numérica se usa ante un rechazo confirmado de los botones.
- Para Puntocode y RANDOM, los servicios generan respuestas comerciales en base a condiciones autorizadas. OpenRouter extrae datos de calificación que el bot contrasta con el contexto. El cambio de marca abre un contexto nuevo.
- Las pruebas de la fase 2 pasaron con Meta y OpenRouter simulados. El despacho desde la bandeja persistente corresponde a la fase 3.

## BOT-001 · Fase 1

- Se implementó el DataSource de TypeORM, las migraciones de base y bandejas, el alta usando el identificador real de Meta y la admisión con firma y deduplicación por tenant y mensaje.
- PostgreSQL 18.6 descartable. `npm run migration:run` pasó en una base vacía y otra creada con el esquema anterior. Nest recuperó el ID y el historial de la sesión anterior. El esquema coincidió con los metadatos de TypeORM.
- Dos POST concurrentes y firmados produjeron una sola entrada pendiente. La firma inválida devolvió 403, el número desconocido no creó fila y una interrupción de PostgreSQL devolvió 503.

## 2026-11-21 · Formato técnico del RFC

- `product_analyst` redacta el PRD y `tech_lead` documenta el módulo, los datos, los contratos y el plan de entrega en el RFC.
- El RFC de BOT-001 contiene el plan por fases y las pruebas marcables. QA registra allí los resultados y la evidencia.

## 2026-11-21 · BOT-001 · Primer RFC

- Puntocode y RANDOM compartirán el número de Puntocode, con un tenant y dos perfiles. Fede atenderá ambas marcas en el mismo chat.
- El RFC en `docs/features/BOT-001/rfc.md` vincula los nueve criterios del PRD general con las pruebas del primer lanzamiento y define el procesamiento persistente de entradas y avisos.
- El MVP sigue pendiente de implementación y ensayo con Meta.

## 2026-11-21 · BOT-001 · Primer PRD

- Fuente de producto: `.agents/product-marketing.md` v1. El pedido define el proyecto como nuevo y el PRD usa el brief para fijar requisitos, sin dar por implementado lo que describe.
- El primer corte propone un piloto con una pyme y un perfil, desde la consulta entrante hasta la entrega al equipo humano. El alcance y los criterios están en `docs/features/BOT-001/prd.md`.
- El PRD es la entrega de esta sesión. El MVP queda pendiente en el tracker.

## 2026-11-21 · HAR-001 · Arnés y equipo de agentes

### Current State

El chat principal coordina siete perfiles en `.codex/agents/`. Las plantillas PRD y RFC comparten los identificadores de aceptación. Un bug de comportamiento conocido puede pasar directamente al corrector y a QA.

### Verification Evidence

| Control | Resultado |
| --- | --- |
| Lectura TOML de los siete perfiles con Python `tomllib` | Siete nombres únicos con descripción e instrucciones. Todos aparecen en `AGENTS.md`. |
| Rutas de skills y plantillas | Las nueve skills locales están en la guía. Se comprobó la instalación global de Jest en este equipo y la existencia de ambas plantillas. |
| `npm run verify` con Node 22.23.4 | Salida 0. TypeScript correcto, 23 pruebas aprobadas en 6 suites y compilación NestJS correcta. |
| `bash init.sh` desde Git Bash | Salida 0. Ejecutó los tres controles del mismo comando npm. |

### Próxima tarea

Registrar el siguiente pedido del usuario con su propio ID en `feature_list.json`. Para futuras entradas anotar fecha, ID, decisión, evidencia y primer paso pendiente.
