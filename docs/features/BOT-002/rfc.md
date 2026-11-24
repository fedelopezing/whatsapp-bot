# RFC · BOT-002 · Recuperación de la calificación de consultas parciales

**Estado** · Completado (verificado con `npm run verify`).

**PRD de referencia** · [BOT-001](../BOT-001/prd.md), AC-2, AC-4 y AC-5. Esta corrección aplica al extractor de los perfiles piloto Puntocode y RANDOM.

## 1. Visión y fases de implementación

El control del webhook entrega el mensaje a la bandeja del tenant. El worker reclama el turno, invoca `WhatsappBotService` y el adaptador de OpenRouter extrae los campos. En la línea de base el adaptador pide JSON por texto, admite 450 tokens y una respuesta vacía produce `ai_unavailable`. Una prueba sintética obtuvo HTTP 200 con contenido vacío y finalización por longitud. La sesión observada registró la derivación por indisponibilidad.

La fase única mejora la instrucción, solicita una salida estructurada y permite recuperar un fallo de generación dentro del turno. Aumentar únicamente el presupuesto deja abierto el problema del formato. Cambiar a un modelo pago añade un gasto y tampoco valida las respuestas. La solución seleccionada utiliza el modelo y la clave existentes del tenant.

- **AC-1** · Ante la pregunta por nombre y rubro, «Ana Soto» aporta únicamente el nombre. La sesión activa solicita campos pendientes, hasta dos por turno.
- **AC-2** · La extracción recupera una respuesta truncada, vacía o ilegible si el segundo intento devuelve campos válidos. Una salida válida termina el intento inmediatamente. Una ausencia legítima de datos cuenta como éxito.
- **AC-3** · El agotamiento de los intentos, una credencial ausente o un error definitivo activan el tratamiento de indisponibilidad de BOT-001. Los datos confirmados, las solicitudes explícitas de atención humana y los límites de perfil conservan su tratamiento.

## 2. Estructura del módulo

| Archivo bajo `src/whatsapp` | Responsabilidad |
| --- | --- |
| `domain/services/whatsapp-profile-qualification.domain.ts` | Instrucciones de extracción por perfil. La pregunta anterior aclara el significado de respuestas breves. Solamente el texto del cliente aporta valores. |
| `infrastructure/providers/openrouter-ai.adapter.ts` | Traducir el contrato de campos al formato del proveedor, comprobar la respuesta y acotar intentos y tiempo. |
| Specs vecinos de adaptador, dominio y aplicación | Reproducir la secuencia y comprobar efectos mediante servicios simulados. |

## 3. Modelo de datos y estados

La corrección usa `QualificationResult`, las claves comerciales del perfil y el historial acotado al contexto vigente. El dominio combina las citas verificables con los campos persistidos. Un objeto vacío o campos ausentes dejan abierta la calificación. Los datos guardados conservan su representación. Cuando se completa el último campo, la aplicación deriva con `qualification_completed`. El alta, las tablas, índices y migraciones quedan fuera del alcance.

## 4. Contratos de API

El contrato público sigue siendo el webhook firmado de BOT-001. La única petición modificada es la extracción a OpenRouter. Para el router gratuito, declarar las claves del perfil mediante JSON Schema y representar explícitamente los datos desconocidos de manera compatible con el validador. Pedir citas breves y dar un ejemplo de una respuesta a dos preguntas que aporta un solo dato. Elevar el presupuesto de extracción a 1.024 tokens como punto de partida. Para modelos de tenant con compatibilidad desconocida, conservar el modo por instrucciones o usarlo como segundo intento ante rechazo específico del formato.

## 5. Eventos y efectos externos

El reintento abarca únicamente la lectura generativa. Presupuestar dos llamadas como máximo, con los reintentos internos del SDK desactivados y un timeout por llamada que deje margen dentro del lease de 30 s, por ejemplo 9 s por intento. Ante errores definitivos de credenciales o permisos se termina de inmediato. El worker conserva la deduplicación por tenant y mensaje, y el mecanismo existente de conciliación para envíos inciertos. La repetición de la extracción ocurre antes de emitir la respuesta al contacto o el aviso al operador.

## 6. Despliegue y recuperación

Desplegar después de Jest y de la puerta de calidad. La recuperación consiste en volver a la versión anterior del adaptador y del prompt. Para repetir una prueba con un contacto ya derivado, usar la operación administrativa de reactivación únicamente en la sesión de prueba autorizada. Las pruebas automáticas utilizan conversaciones ficticias.

## 7. Plan de implementación atómico y DoD

### Fase 1 · Extracción recuperable de datos parciales

- [x] **T-1.1** · QA reproduce la respuesta incompleta con un doble de OpenRouter y registra la línea de base. Depende del RFC.
- [x] **T-1.2** · Implementación ajusta el prompt, el contrato de salida y la política de recuperación del adaptador. Depende de T-1.1.
- [x] **T-1.3** · QA verifica los criterios y la puerta completa. El coordinador integra la evidencia y el revisor comprueba el alcance. Depende de T-1.2.

| Paso | Preparación y acción | Resultado esperado | Evidencia |
| --- | --- | --- | --- |
| [x] QA-1.1 · AC-1 | Jest, sesión piloto activa y nombre ficticio tras pregunta doble. Ejecutar specs de dominio y bot. | Nombre conservado, siguientes preguntas sobre los faltantes, sesión activa y ningún aviso de derivación. | `whatsapp-bot.service.spec.ts` ("uses guided natural reply on pilot greeting and partial name without premature handoff"): conserva `name: 'Juan Perez'` y mantiene `ACTIVE_BOT`. |
| [x] QA-1.2 · AC-2 | Jest, adaptador simulado. Probar contenido truncado o mal formado seguido de extracción válida, éxito inicial y campos desconocidos. | Hasta dos llamadas de extracción, un turno, campos válidos comprobados contra el historial. Respuesta válida sin datos finaliza en un intento. | `openrouter-ai.adapter.spec.ts` ("recovers a short name after an empty truncated completion", "falls back to prompt-only extraction when json_schema is rejected with 400", "stops immediately on 401..."). |
| [x] QA-1.3 · AC-3 | Jest, simular fallos persistentes, clave ausente y petición explícita de operador. Ejecutar specs del adaptador y bot, después `npm run verify`. | Se respeta el presupuesto de llamadas; la indisponibilidad y la petición de operador conservan sus motivos respectivos. Puerta completa aprobada. | `npm run verify` aprobado: `format:check`, `lint`, `typecheck`, `build` y 13 suites / 73 pruebas en Jest. |
