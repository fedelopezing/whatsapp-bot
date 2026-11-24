# RFC · BOT-001 · Un bot de Puntocode para Puntocode y RANDOM

**Estado** · Fases 1 y 2 verificadas en local · 2026-11-21

**Requisitos** · [PRD del producto](prd.md) y [PRD del primer lanzamiento Puntocode + RANDOM](../../prd-puntocode-random-bot.md)

## 1. Visión y fases de implementación

| Fase | Entrega del MVP |
| --- | --- |
| 1 · Datos, alta y entrada | Migraciones compatibles y recepción duradera por tenant. |
| 2 · Enrutamiento y calificación | Selección de marca y reglas de atención por perfil. |
| 3 · Derivación, avisos y pausa | Pase humano y notificaciones con recuperación. |
| 4 · Verificación y ensayo | Pruebas automatizadas y ensayo controlado con el número de Puntocode. |

### Decisión técnica

El primer despliegue usa el número comercial de Puntocode indicado en el PRD específico. La web de Puntocode y los enlaces de Instagram y Taplink de RANDOM llevan al mismo chat. Hay una aplicación NestJS, una integración directa con Meta Cloud API, un tenant activo `puntocode-random` identificado por el `phone_number_id` real y dos perfiles en ese tenant, `puntocode` y `random`. Puntocode opera ambas marcas y Fede atiende las derivaciones en el mismo chat. La respuesta inicial de RANDOM aclara que su canal de pedidos lo gestiona Puntocode.

El PRD específico determina el alcance del primer lanzamiento: habilita los dos perfiles, los enlaces, los botones y el formulario de Puntocode. Mantiene la atención directa para futuros tenants de un solo perfil y el aislamiento entre números del PRD general. Se consideró separar el despliegue por marca, lo que exigiría separar también los números de entrada o introducir un servicio adicional que repartiera las conversaciones. La configuración con dos perfiles conserva el número y la operación humana compartidos.

### Flujo actual y contratos afectados

La entrada está en `WhatsappWebhookController`. `WhatsappBotService.handleIncomingWebhook` recorre los mensajes, resuelve el tenant en `TenantsService` y busca la sesión por tenant y teléfono. `WhatsappRouterService` decide el perfil, `WhatsappAiService` consulta a OpenRouter y `WhatsappCloudApiService` y `WhatsappNotificationService` envían mensajes y avisos.

El checkout ya contiene el enrutador, los dos perfiles, las tres etapas de sesión y el reset administrativo. El POST espera el procesamiento en línea. La resolución del tenant admite un registro de arranque con identificador de ejemplo. La IA recibe historial compartido y su marcador activa la derivación. El estado puede guardarse después de un envío al contacto. Estos puntos requieren verificación y cambios antes del lanzamiento.

### Enrutamiento y calificación

En `HUMAN_HANDOFF` dentro de la ventana de silencio, archivar cada mensaje nuevo y ampliar la ventana de inactividad. Fuera de ese estado, resolver en este orden:

1. **Derivación directa.** Una solicitud expresa de hablar con una persona o la recepción de imagen, audio o documento deriva con el perfil explícito o activo, si existe. Un formulario de Puntocode completo deriva con el perfil `puntocode`. Validar el encabezado previsto y valores utilizables en nombre y correo. Registrar el motivo y los campos faltantes. Para multimedia se registra tipo y referencia mínima del mensaje. Fede revisa el archivo en WhatsApp.
2. **Elección explícita.** Aceptar botones conocidos y los prefijos preparados de ambos negocios. Un prefijo de origen o botón válido tiene prioridad sobre las palabras del resto del texto. Los enlaces `wa.me` identifican la línea por el texto prellenado que el contacto efectivamente envía. QA debe comprobar los textos publicados.
3. **Contexto y desambiguación.** Al iniciar, una palabra de dominio inequívoca puede escoger el perfil. Si hay ambigüedad, conservar el perfil activo cuando corresponda o pedir selección. Un saludo sin perfil activo muestra «Desarrollo & Web» e «Impresión 3D» con cero llamadas a OpenRouter. Usar `1` y `2` como alternativa si los botones fallan de forma confirmada, y reconocer esos números solo mientras se espera una elección. Los futuros tenants de un perfil entran directo a su configuración.

Tras elegir, usar únicamente las reglas comerciales, el resumen de calificación y el historial conversacional de ese perfil. Etiquetar los turnos nuevos por perfil. Al cambiar de marca o reactivar la automatización, iniciar un nuevo contexto de calificación y conservar el historial operativo. Para mensajes antiguos sin perfil, preservarlos en el historial y comenzar el contexto de IA con turnos etiquetados. El dato que falta y el resumen deben poder inspeccionarse sin consultar al modelo otra vez.

| Perfil | Datos requeridos |
| --- | --- |
| Puntocode | Nombre y empresa o rubro, necesidad o funcionalidades, preferencia entre presupuesto por chat y llamada. |
| RANDOM | Producto y variante o medida aplicable, personalización o fotos, ciudad o barrio para envío o retiro. |

Validar los datos por perfil antes del pase automático. El código decide la transición a partir de campos válidos y del motivo de derivación. `[HANDOFF_READY]` puede servir como indicación de la IA y se retira del texto visible. Las respuestas citan únicamente condiciones comerciales autorizadas. Si el dato falta, ofrecer confirmación humana. Mantener un máximo de dos preguntas por respuesta.

### Persistencia, concurrencia y envíos

- **Entrada duradera.** Mantener el GET de verificación y autenticar las notificaciones POST de Meta sobre el cuerpo crudo. Validar su estructura, separar mensajes de estados de entrega y resolver solo IDs activos exactos. Los IDs desconocidos se descartan con un registro operativo sin contenido de chat. Guardar los mensajes admitidos con clave única `(tenant_id, provider_message_id)` antes de responder 200. Ante un fallo de persistencia devolver un error transitorio para permitir reintento. [Validación de webhooks de Meta](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/)
- **Procesamiento.** Usar una bandeja de entrada y una bandeja de salida persistentes en PostgreSQL con un worker de NestJS. Reclamar trabajo en transacciones breves con lease y recuperación. Procesar en orden de recepción persistida por `(tenant_id, teléfono)`, con un único turno en curso por sesión. Hacer llamadas externas fuera de transacciones. Antes de confirmar efectos, comprobar el lease y la versión de sesión, también actualizada por el reset, para invalidar un resultado que quedó obsoleto.
- **Derivación y pausa.** Guardar en una transacción el estado `HUMAN_HANDOFF`, el motivo, `handoffAt`, `leadSummary` y las salidas pendientes. Generar una confirmación al contacto que indique que el caso quedó registrado. Usar 24 horas por defecto desde la última actividad entrante única durante el pase. Un evento repetido, un estado de entrega o un eco saliente no extienden la pausa. El primer mensaje al alcanzar el límite se procesa como un turno nuevo. El operador autorizado puede reactivar mediante `POST /api/v1/admin/sessions/:sessionId/reset`.
- **Avisos independientes.** Resend envía el resumen, la marca y el enlace al chat a Puntocode. WhatsApp para administración es opcional, con destino diferente al contacto y al número emisor. Registrar cada efecto con una clave única por evento, propósito, canal y destinatario. Distinguir pendiente, aceptado, fallido y resultado incierto. Reintentar con espera y límite los fallos transitorios confirmados. Ante un timeout ambiguo tras enviar, usar idempotencia del proveedor cuando esté disponible o dejar el efecto para conciliación antes de reenviar. La aceptación de un proveedor y la entrega confirmada son resultados distintos.
- **Fallo de IA.** Mantener una salida determinista y derivar el turno con motivo técnico, incluso con datos incompletos. Un fallo de aviso conserva el pase humano y permite que el otro canal complete su envío. Registrar estado por canal para que Puntocode pueda recuperar únicamente el aviso pendiente.

La pausa del bot se mide independientemente de la ventana de atención comercial de Meta. Configurar la versión de Graph soportada por la cuenta y validar el envío al número administrativo con las reglas de mensajería aplicables. Habilitar ese aviso solo si la cuenta, la plantilla cuando corresponda y el costo están confirmados. El presupuesto inicial de infraestructura usa el servidor y PostgreSQL previstos en el PRD. Medir el uso de proveedores durante el piloto. [WhatsApp Cloud API](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview/)

## 2. Estructura del módulo
```text
src/
├── tenants/
│   ├── tenants.service.ts                       # Alta y resolución exacta de tenant
│   └── constants/default-puntocode-random.seed.ts # Dos perfiles y reglas comerciales
├── whatsapp/
│   ├── whatsapp.module.ts                       # Registro de proveedores y repositorios
│   ├── whatsapp-webhook.controller.ts           # Contrato de entrada Meta
│   ├── whatsapp-admin.controller.ts             # Lectura y reset de sesiones
│   ├── entities/whatsapp-session.entity.ts      # Conversación y estado por tenant
│   └── services/
│       ├── whatsapp-router.service.ts           # Selección determinista de perfil
│       ├── whatsapp-bot.service.ts              # Calificación y transición de sesión
│       ├── whatsapp-ai.service.ts               # Adaptador OpenRouter
│       ├── whatsapp-cloud-api.service.ts        # Adaptador Meta Graph
│       └── whatsapp-notification.service.ts     # Avisos de derivación
└── migrations/                                  # Propuesto · bandejas y versión de sesión
```

Agregar al módulo repositorios TypeORM y un worker para las bandejas persistentes. El worker procesa el turno; el bot conserva las reglas de negocio. Los adaptadores externos reciben la configuración del tenant resuelto.

## 3. Modelo de datos y estados

| Entidad o tabla | Campos principales | Claves y reglas |
| --- | --- | --- |
| `WhatsappTenant` · existente | UUID, slug, identificador de número de Meta, perfiles JSONB, TTL, configuración de avisos | Resolver un tenant activo por identificador exacto. Mantener dos perfiles en `puntocode-random`. |
| `WhatsappSession` · ampliar | UUID, tenant y teléfono, estado, perfil activo, historial JSONB, `lastInteractionAt`, `handoffAt`, `leadSummary`. Las migraciones agregan `version`, `handoffReason` nullable y `profileContext` JSONB nullable. | Conservar la restricción única por tenant y teléfono. Las escrituras de turno y reset actualizan la versión. Los turnos nuevos guardan el perfil y el ID de contexto, y los campos de calificación persisten fuera del historial recortado. |
| `whatsapp_inbound_events` · propuesta | UUID, tenant UUID, ID de mensaje de Meta y teléfono de sesión, entrada normalizada JSONB, estado, intentos, fecha de recepción y vencimiento de lease `TIMESTAMPTZ`. | Único por tenant e ID de mensaje. Índice para trabajo pendiente por fecha y consulta por tenant y teléfono. |
| `whatsapp_outbound_effects` · propuesta | UUID, evento de origen UUID, propósito, canal, destinatario, carga JSONB, estado, intentos, próxima ejecución y referencia del proveedor nullable. | Único por evento, propósito, canal y destinatario. Índice por estado y próxima ejecución. Usar referencias al evento para mantener el alcance del tenant. |

| Estado | Evento | Transición |
| --- | --- | --- |
| `ACTIVE_BOT` | Mensaje sin perfil resoluble en un número con dos perfiles | `AWAITING_PROFILE` |
| `AWAITING_PROFILE` | Elección válida | `ACTIVE_BOT` con perfil asignado |
| `ACTIVE_BOT` o `AWAITING_PROFILE` | Derivación válida | `HUMAN_HANDOFF` con resumen y salidas pendientes |
| `HUMAN_HANDOFF` | Mensaje único antes del TTL | Mantiene el silencio y extiende la ventana |
| `HUMAN_HANDOFF` | TTL alcanzado o reset autorizado | `ACTIVE_BOT` y nuevo contexto de calificación |

## 4. Contratos de API

Rutas bajo `/api/v1`. Las rutas administrativas tienen alcance de operador de Puntocode.

| Método | Ruta | Autenticación | Entrada | Salida esperada |
| --- | --- | --- | --- | --- |
| GET | `/whatsapp/webhook` | Token de verificación | Modo, token y challenge de Meta | 200 con challenge válido. 403 si falla la verificación. |
| POST | `/whatsapp/webhook` | Firma de Meta | Lote de mensajes o estados | 200 tras persistir las entradas conocidas. Rechazar firma inválida y devolver error transitorio si falla la persistencia. |
| GET, POST, PATCH | `/admin/tenants` y `/admin/tenants/:id` para PATCH | `x-api-key` | DTO de alta o edición cuando corresponda | Configuración de tenants con credenciales excluidas de la respuesta. |
| GET | `/admin/sessions` | `x-api-key` | Filtro de tenant y límite | Sesiones según el filtro. |
| POST | `/admin/sessions/:sessionId/reset` | `x-api-key` | ID de sesión | Sesión reactivada y versión incrementada. 404 si el ID no existe. |

## 5. Eventos y efectos externos

| Evento o efecto | Disparador | Consumidor | Garantía esperada |
| --- | --- | --- | --- |
| Mensaje entrante de Meta | Webhook válido con número conocido | Worker de entrada | Una entrada duradera por mensaje y tenant. |
| Derivación registrada | Calificación completa, formulario, pedido humano, archivo o fallo de IA | Worker de salida a partir de las filas persistidas | Estado de sesión y avisos pendientes se guardan en la misma transacción. |
| Aviso de correo o WhatsApp | Efecto pendiente por destino | Resend o Meta Cloud API | Resultado independiente por destino. Los resultados inciertos se concilian antes de repetir. |
| Estado de entrega de Meta | Notificación de estado | Procesador de estados | Asociar al ID del proveedor cuando esté disponible. El evento no cuenta como turno ni extiende la pausa. |

## 6. Decisiones abiertas, despliegue y recuperación

1. Confirmar el `phone_number_id`, la cuenta de Meta y que Fede puede enviar y recibir desde el celular sobre el mismo número después de conectar Cloud API. Validar destinatario de correo, enlaces exactos de ambos negocios y datos comerciales del seed. Definir retención de conversaciones, contenido de alertas y acceso administrativo junto con Puntocode.
2. Añadir un DataSource y migraciones TypeORM. Probar desde una base vacía y desde una copia de esquema con sesiones preexistentes. Para una base existente, comprobar el esquema antes de establecer la línea base de migraciones. Añadir tablas y campos compatibles, preservar IDs e historial y mantener `synchronize` desactivado en producción. Sembrar o actualizar el tenant por slug sin sobrescribir la configuración operativa existente. Evitar el identificador de ejemplo en producción.
3. Desplegar detrás de HTTPS con configuración validada y almacenamiento de secretos fuera del repositorio. Activar el webhook y el procesamiento tras demostrar el circuito con datos de prueba. Confirmar los flujos web Puntocode, RANDOM, saludo ambiguo y derivación silenciosa. Revisar latencia, pendientes por canal y edad de la tarea más antigua.
4. Si el piloto presenta un fallo operativo, pausar envíos automáticos y mantener a Fede atendiendo en WhatsApp. Conservar las bandejas persistidas, conciliar los envíos inciertos y reanudar desde el estado guardado. Si hay que revertir la aplicación, conservar el esquema aditivo y suspender el worker nuevo hasta que las versiones y los eventos pendientes sean compatibles.

## 7. Plan de implementación atómico y DoD

### Trazabilidad de criterios

Orden de trabajo: persistencia y migraciones, entrada y worker, enrutamiento y perfiles, derivación y avisos, pruebas y ensayo operativo. `data_engineer` lleva migraciones y constraints. `senior_backend` lleva los servicios de dominio, webhook, clientes externos y acciones administrativas. `qa_engineer` lleva los specs Jest y las pruebas PostgreSQL de concurrencia, y `code_reviewer` verifica aislamiento, permisos y fallos parciales.

| Criterio | Componentes afectados | Evidencia esperada |
| --- | --- | --- |
| AC-1 | `TenantsService`, seed y webhook | Un número real configurado para el tenant selecciona ambos perfiles. Una firma inválida o identificador desconocido no genera acciones. |
| AC-2 | `WhatsappRouterService`, bot y Cloud API | Enlaces de ambos orígenes, saludo con dos botones, alternativa numérica, elección y un tenant de un perfil. Los saludos de selección generan cero llamadas a IA. Medir la meta de botones en menos de 1 segundo desde la recepción hasta la aceptación de Meta durante el ensayo piloto. |
| AC-3 | `WhatsappAiService` y configuración de perfiles | Casos de precio referencial y cotización a medida en ambos perfiles. Probar cambio de marca y comprobar que el contexto de IA contiene solo el perfil seleccionado. |
| AC-4 | Bot, sesión y calificación | Completar los tres datos de cada marca en varios turnos. Verificar resumen, campos requeridos y formulario completo frente a uno incompleto. |
| AC-5 | Router y derivación | Pedido de Fede y recepción de imagen, audio o documento derivan con datos parciales y motivo visible. |
| AC-6 y AC-9 | Bandejas persistentes, OpenRouter y notificaciones | Duplicado concurrente, reinicio después de guardar, caída de IA, correo aceptado con WhatsApp fallido y timeout ambiguo. Una derivación y un efecto lógico por destino. |
| AC-7 | Sesión y reset administrativo | Reloj controlado antes, al límite y después de 24 horas de inactividad, extensión por entrada única, TTL configurado y reactivación manual autorizada. |
| AC-8 | Tenant, sesión y workers | El mismo remitente escribe a dos números de prueba y cada tenant conserva historial, credenciales, avisos y pausa propios. |

Ejecutar `npm run verify`, pruebas de migración en PostgreSQL descartable y un ensayo con números y destinatarios controlados. Registrar primera respuesta automática, calificaciones, avisos por canal y atención humana con los denominadores del PRD general. Medir además el porcentaje de enlaces publicados que entran al perfil correcto y los casos de interferencia durante la pausa.

QA ejecuta los controles en el orden indicado. Cada control se marca al cumplir su resultado esperado. Anotá fecha, versión, entorno, resultado y evidencia por ID. Si una prueba queda bloqueada o falla, conservá la casilla abierta, registrá el motivo y repetila tras resolverlo. Usá contactos y destinatarios de prueba y ocultá los datos privados en las evidencias.

### Fase 1 · Datos, alta y entrada

- [x] **T-1.1** · `data_engineer` prepara migraciones de sesiones y bandejas persistentes, con compatibilidad para filas existentes. Dependencias: ninguna.
- [x] **T-1.2** · `senior_backend` configura el tenant y sus dos perfiles, autentica el webhook y persiste entradas por ID del proveedor. Depende de T-1.1.

**DoD de la fase · QA**

- [x] **QA-1.1 · AC-1** · PostgreSQL 18.6 descartable. `npm run migration:run` pasó en una base vacía y otra creada con las entidades anteriores. Nest arrancó con el tenant sintético y la consulta de la base anterior confirmó que se conservaron el ID y el texto del historial.
- [x] **QA-1.2 · AC-1, AC-6** · Nest con cuerpo crudo y PostgreSQL 18.6 descartable. Dos POST concurrentes del mismo mensaje retornaron 200 y dejaron una sola fila pendiente. Firma inválida retornó 403. Número desconocido retornó 200 sin crear fila. Al terminar las conexiones y bloquear temporalmente nuevas conexiones a la base de prueba, el webhook retornó 503.

### Fase 2 · Enrutamiento y calificación

- [x] **T-2.1** · `senior_backend` implementa selección de marca por enlace, palabras clave y botones, con alternativa numérica y atención directa de un perfil. Depende de T-1.2.
- [x] **T-2.2** · `senior_backend` valida datos y respuestas comerciales por perfil, preserva el aislamiento del contexto y detecta formularios completos. Depende de T-2.1.

**DoD de la fase · QA**

- [x] **QA-2.1 · AC-2** · Los specs de enrutador, bot y Cloud API verificaron los textos prellenados de ambas marcas, las palabras clave, las dos elecciones, el saludo sin IA, la alternativa numérica ante rechazo confirmado y la entrada directa de un perfil. Un timeout de Meta no disparó otro menú. Se usaron dobles de Meta y OpenRouter.
- [x] **QA-2.2 · AC-3, AC-4** · Los specs de bot, IA y calificación verificaron precios y condiciones autorizados, cotizaciones a medida, acumulación por perfil, cambio de marca con contexto aislado y formulario completo frente a incompleto. La decisión de derivar se verificó en los servicios con dobles. El procesamiento de derivaciones a partir de eventos persistidos corresponde a la fase 3.

### Fase 3 · Derivación, avisos y pausa

- [x] **T-3.1** · `senior_backend` implementa pase por calificación, formulario, pedido humano, adjunto o fallo de IA, y controla pausa y reset. Depende de T-2.2.
- [x] **T-3.2** · `senior_backend` procesa avisos independientes, estados, reintentos y conciliación. Depende de T-1.1 y T-3.1.

**DoD de la fase · QA**

- [ ] **QA-3.1 · AC-4, AC-5, AC-9** · Con una consulta incompleta, pedí hablar con Fede. En sesiones nuevas, enviá una imagen, audio y documento y simulá un fallo de IA en otra. En otras dos sesiones completá los campos de RANDOM y enviá un formulario completo de Puntocode. Abrí cada registro. Esperá pase en el mismo turno, pausa y motivo correcto, con los datos parciales y el tipo de archivo disponible donde corresponda. Evidencia: ___.
- [ ] **QA-3.2 · AC-6, AC-9** · En PostgreSQL de prueba, ingresá el mismo evento en concurrencia y reiniciá el worker después de persistirlo. Probá correo exitoso, configuración sin WhatsApp, y luego WhatsApp habilitado con fallo confirmado y timeout ambiguo. Verificá una derivación, un efecto lógico por destino habilitado, correo independiente, reintento acotado ante fallo confirmado y conciliación antes de reenviar un resultado incierto. Evidencia: ___.
- [ ] **QA-3.3 · AC-7, AC-8** · Con reloj controlado y dos tenants, derivá al mismo remitente solo en Puntocode. Enviá una entrada única durante la pausa, repetí esa entrada y simulá un evento de estado. Probá justo antes del nuevo límite y, con sesión independiente, exactamente en el límite. Repetí con TTL personalizado y con reset sin y con autorización. Verificá silencio hasta el límite, extensión solo por entrada única, reactivación autorizada y estados, historiales y avisos aislados entre tenants. Evidencia: ___.

### Fase 4 · Verificación y ensayo

- [ ] **T-4.1** · `qa_engineer` integra resultados y `code_reviewer` revisa seguridad, aislamiento y fallos parciales. Depende del DoD de las fases 1 a 3.
- [ ] **T-4.2** · Puntocode prepara el ensayo con el número, los enlaces y los destinos controlados, y confirma que Fede puede operar el chat desde el celular. Depende de T-4.1.

**DoD de la fase · QA**

- [ ] **QA-4.1 · AC-1 a AC-9** · En la versión candidata, ejecutá `npm run verify` y adjuntá resultados de chequeo de tipos, Jest y build. Cruzá cada AC con su evidencia, verificá el cierre de los hallazgos bloqueantes y registrá las pruebas que usaron simulaciones. Evidencia: ___.
- [ ] **QA-4.2 · AC-1, AC-2, AC-5, AC-6, AC-7** · Con autorización y contactos de prueba, abrí los enlaces de la web e Instagram o Taplink y comprobá el enrutamiento al mismo número. Enviá un saludo genérico y medí el tiempo hasta la aceptación de los botones por Meta. Pedí a Fede, verificá el correo y el aviso administrativo si está habilitado, hacé responder a Fede desde el celular en el mismo chat y enviá otro mensaje dentro de la pausa. Esperá selección correcta, menú con cero llamadas a IA, alerta por los canales habilitados y continuidad humana sin respuesta automática durante la pausa. Registrá la medición frente al objetivo de menos de un segundo. Evidencia: ___.
