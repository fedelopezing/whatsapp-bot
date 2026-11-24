# Constitución de ingeniería de Puntocode WhatsApp Bot

**Vigencia · 2026-11-23.** Esta Constitución rige el desarrollo y la revisión del backend. Aplica a personas y agentes. Los PRD definen el comportamiento de producto, los RFC especifican su implementación y el arnés coordina la entrega. Las enmiendas arquitectónicas se documentan aquí con su justificación antes de implementarlas.

**Swagger/OpenAPI es obligatorio para todos los endpoints HTTP**, incluidos los administrativos y ambos métodos del webhook de Meta. La sección 15 define el contrato que debe verificar QA.

## Índice

1. [Principios](#1-principios)
2. [Arquitectura y módulos](#2-arquitectura-y-módulos)
3. [Nomenclatura](#3-nomenclatura)
4. [Inyección de dependencias](#4-inyección-de-dependencias)
5. [Validación de entradas](#5-validación-de-entradas)
6. [Errores y excepciones](#6-errores-y-excepciones)
7. [Acceso a datos](#7-acceso-a-datos)
8. [Eventos y efectos externos](#8-eventos-y-efectos-externos)
9. [Seguridad](#9-seguridad)
10. [Rendimiento y migraciones](#10-rendimiento-y-migraciones)
11. [Tipado](#11-tipado)
12. [Observabilidad](#12-observabilidad)
13. [Configuración](#13-configuración)
14. [Pruebas](#14-pruebas)
15. [Documentación de API con Swagger](#15-documentación-de-api-con-swagger)
16. [Tenants y perfiles](#16-tenants-y-perfiles)
17. [Agentes y gobernanza](#17-agentes-y-gobernanza)

## 1. Principios

Puntocode opera un monolito modular NestJS con PostgreSQL y TypeORM. El dominio decide qué ocurre en una conversación. Los adaptadores traducen esa decisión a operaciones de PostgreSQL, Meta Cloud API, OpenRouter o Resend. Validar los datos al entrar, conservar el contexto del tenant y hacer explícito qué operación puede repetirse.

## 2. Arquitectura y módulos

La arquitectura objetivo es hexagonal por módulo. `tenants` administra la configuración comercial y `whatsapp` procesa conversaciones. La migración completa de ambos módulos requiere un RFC dedicado antes de incorporar nuevas funcionalidades. El árbol describe la estructura objetivo.

```text
src/
├── main.ts                         # Bootstrap HTTP, validación y Swagger
├── app.module.ts                   # Composición de módulos
├── common/                         # Guards y utilidades transversales
├── database/migrations/            # Historial de cambios de esquema y datos
└── <modulo>/
    ├── domain/ports/               # Contratos y tokens del consumidor
    ├── application/                # Casos de uso y fachada pública
    ├── infrastructure/
    │   ├── http/                   # Controllers, DTOs y decoradores Swagger
    │   ├── persistence/            # Entidades ORM, mappers y repositorios
    │   └── providers/              # Adaptadores de servicios externos
    └── <modulo>.module.ts          # Registro de providers y exports
```

| Capa | Dependencias permitidas | Regla de revisión |
| --- | --- | --- |
| Dominio | TypeScript y dominio propio | Las reglas se ejecutan sin NestJS, TypeORM ni SDKs. |
| Aplicación | Dominio propio, puertos e inyección de NestJS | Cada caso de uso puede probarse sustituyendo sus adaptadores. |
| Infraestructura | Aplicación y dominio propios, frameworks y SDKs | Cada adaptador convierte entre el formato externo y el contrato interno. |
| Módulo NestJS | Providers propios y módulos proveedores declarados | El ensamblaje conecta tokens y adaptadores. |

Si WhatsApp necesita configuración de tenants, define un puerto en su dominio. Su adaptador invoca la fachada pública de aplicación de tenants. Las entidades ORM, DTOs HTTP y repositorios son privados de su módulo. `common/` se reserva para código transversal independiente del negocio.

## 3. Nomenclatura

Usar inglés en los identificadores y español en la documentación operativa. Archivos en `kebab-case`, clases y tipos en `PascalCase`, métodos y propiedades en `camelCase`, constantes y tokens en `UPPER_SNAKE_CASE`. Nombrar los métodos por su efecto, como `resolveTenantByPhoneNumberId`. Usar sufijos que identifiquen el rol, como `.controller.ts`, `.service.ts`, `.dto.ts`, `.orm-entity.ts`, `.repository.ts`, `-swagger.decorators.ts` y `.spec.ts`. Conservar los identificadores públicos y de persistencia existentes al mover archivos.

## 4. Inyección de dependencias

Inyectar por constructor con `private readonly`. Un puerto que se representa con una interfaz TypeScript necesita un token de ejecución registrado por el módulo. Inyectar el puerto en el caso de uso y entregar el adaptador con `useClass` o `useExisting`. Mantener visibles las dependencias en el constructor y acotar cada contrato a las operaciones que consume.

## 5. Validación de entradas

Los DTOs HTTP declaran tipos, restricciones de `class-validator` y metadatos OpenAPI. Usar `@IsOptional()` para campos opcionales y validar también propiedades anidadas y límites de listas. Mantener el `ValidationPipe` global con `whitelist`, `forbidNonWhitelisted` y `transform`.

El webhook de Meta recibe un formato externo extensible. Verificar la firma sobre los bytes originales antes de admitir el lote. Validar el sobre y los mensajes admitidos antes de mapearlos al dominio. Declarar el esquema público del webhook expresamente en Swagger aunque el parámetro TypeScript sea `unknown`.

## 6. Errores y excepciones

El dominio expresa fallos de negocio. El adaptador HTTP los traduce a códigos estables y respuestas documentadas. Por ejemplo, un conflicto de unicidad al registrar un tenant corresponde a 409; la indisponibilidad temporal de la bandeja de entrada corresponde a 503. El duplicado de un mensaje ya admitido conserva la confirmación satisfactoria al proveedor. Redactar errores públicos sin SQL, stack traces, claves ni contenido del chat.

## 7. Acceso a datos

Los casos de uso dependen de puertos de repositorio. Las implementaciones TypeORM, el `DataSource` y las entidades de persistencia pertenecen a infraestructura. En el refactor, trasladar allí las inyecciones directas de `Repository<T>` que hoy existen en servicios. Los filtros de tenant forman parte del contrato del repositorio. Usar parámetros en consultas y el mismo administrador transaccional para todas las escrituras de una operación atómica.

## 8. Eventos y efectos externos

La recepción utiliza una bandeja persistente en PostgreSQL. Confirmar un lote admitido después de persistirlo y deduplicar por tenant e identificador de mensaje del proveedor. Para la fase de despacho, guardar la transición de sesión y sus efectos pendientes en una transacción breve. Enviar a proveedores fuera de ella. Registrar por separado el resultado de cada canal. Un timeout posterior al envío requiere conciliación antes de reintentar. El RFC de la funcionalidad identifica productor, consumidor, clave de idempotencia y recuperación.

## 9. Seguridad

- Proteger rutas administrativas con `AdminApiKeyGuard` y el header `x-api-key`.
- En el GET del webhook validar el token de verificación de Meta. En el POST verificar `X-Hub-Signature-256` con HMAC-SHA256 sobre el cuerpo crudo y comparación en tiempo constante.
- Usar DTOs de salida con campos permitidos explícitos. Credenciales y secretos de configuración pertenecen exclusivamente al servidor.
- Usar datos sintéticos en ejemplos Swagger, logs de prueba, PRD, RFC y evidencias. Acotar el acceso a sesiones e historial al alcance autorizado del operador.

## 10. Rendimiento y migraciones

Diseñar índices según las consultas reales. Conservar la unicidad de sesión por tenant y teléfono y de entrada por tenant y mensaje. Limitar listados e historial enviado al modelo, evitar N+1 y medir planes de consulta antes de agregar índices. En el despacho concurrente, usar transacciones cortas y comprobar propiedad del trabajo antes de confirmar efectos.

Versionar cambios de esquema y datos en `src/database/migrations/`. Mantener `synchronize: false`. Las migraciones de producción avanzan hacia delante. Probar una base vacía y otra con datos previos, incluyendo conservación de IDs e historial. Registrar en el RFC el orden de despliegue, compatibilidad y recuperación.

## 11. Tipado

Declarar retornos públicos de controladores, casos de uso y puertos. Usar `unknown` para datos sin validar y estrechar el tipo antes de consumirlos. Representar estados y resultados externos con tipos que distingan éxito, fallo confirmado y resultado incierto. Mantener los chequeos de TypeScript del proyecto y evitar `any` o aserciones que oculten errores de contrato.

## 12. Observabilidad

Usar el logger de NestJS con contexto del componente y un identificador operativo para correlacionar entrada, sesión y efecto. Registrar decisiones de enrutamiento, reintentos y fallos por canal con datos mínimos. Para el despacho medir antigüedad de pendientes, latencia hasta la primera respuesta y resultados inciertos. Excluir tokens, teléfonos completos, mensajes y resúmenes de leads de los logs.

## 13. Configuración

Cargar configuración por entorno en el arranque y documentar sus nombres en `.env.example`. Validar los valores necesarios para cada integración habilitada. Diferenciar el token del GET del webhook, el secreto de firma del POST y el token de acceso a Graph. Resolver número, perfil y destinatarios del tenant activo antes de cualquier envío. Usar secretos exclusivos de prueba en entornos locales.

## 14. Pruebas

- **Dominio y aplicación.** Probar transiciones, calificación y aislamiento con puertos en memoria y reloj controlado.
- **Infraestructura.** Probar controladores, mappers y adaptadores con Jest. Para unicidad, concurrencia, índices y migraciones usar PostgreSQL descartable. Simular Meta, OpenRouter y Resend en local y CI.
- **Fronteras arquitectónicas.** La verificación debe incluir una prueba automática que falle por imports prohibidos entre capas o módulos. El RFC de adopción debe cubrir esta prueba.
- **Evidencia.** Ejecutar `npm run verify` antes de cerrar un cambio de código. Para cambios HTTP, comprobar además el documento OpenAPI generado. Registrar resultado y evidencia en el DoD del RFC.

### Control de calidad

- Prettier verifica `src/**/*.ts` con dos espacios, comillas simples, punto y coma, 80 columnas como objetivo y finales LF. Usar `npm run format` para aplicar el formato.
- ESLint aplica las reglas recomendadas de JavaScript y TypeScript. Las variables sin usar, los `any` explícitos y las promesas sin gestionar fallan en lint. Usar `npm run lint:fix` para correcciones automáticas.
- `npm run verify` ejecuta formato, lint, tipos, build y Jest con cobertura. Formato y lint verifican sin editar los fuentes. Jest reporta cobertura sin un umbral mínimo.
- El workflow **Code Quality Check** ejecuta los controles en GitHub Actions para pushes y PR dirigidos a `main` o `develop`. Para aprobar el cambio deben pasar todos los pasos.

## 15. Documentación de API con Swagger

**Todo endpoint HTTP nuevo o modificado debe entregar su contrato Swagger en el mismo cambio.** El bootstrap configura `DocumentBuilder`, genera la especificación con `SwaggerModule.createDocument` y monta Swagger UI en `/api/v1/docs`. La especificación JSON se consulta en `/api/v1/docs-json`.

| Elemento | Documentación obligatoria |
| --- | --- |
| Controlador y operación | `@ApiTags()`, `@ApiOperation()` con el propósito de negocio, método y ruta efectivos. |
| Parámetros, cuerpo y headers | Declarar path y query con `@ApiParam()` y `@ApiQuery()` cuando apliquen. Para cuerpos externos y firmas usar `@ApiBody()` y `@ApiHeader()` con esquema y ejemplo sintético. |
| Modelos de entrada y salida | DTOs separados. Cada propiedad expuesta lleva `@ApiProperty()` o `@ApiPropertyOptional()`, tipo, descripción y ejemplo apropiado. Incluir arrays, enums, nulabilidad y modelos anidados donde correspondan. |
| Respuestas | Declarar la respuesta satisfactoria con su código y esquema, y cada error previsto con su código y significado. Se admiten `@ApiResponse()` y decoradores específicos como `@ApiOkResponse()`. |
| Autenticación | Las operaciones administrativas declaran `@ApiSecurity('x-api-key')` con el nombre registrado por `DocumentBuilder.addApiKey`. Los webhooks declaran el mecanismo de Meta correspondiente al método. |

Agrupar los decoradores por operación con `applyDecorators` en `infrastructure/http/decorators/<feature>-swagger.decorators.ts` del módulo. En controladores existentes, usar el directorio `decorators/` de la feature durante la transición. Mantener `@ApiTags()` y la seguridad común a nivel de controlador cuando correspondan. Los decoradores de documentación describen el contrato; el guard y la validación lo hacen cumplir.

**Ejemplo de contrato del webhook**

| Operación | Qué debe poder interpretar un integrador en Swagger |
| --- | --- |
| `GET /api/v1/whatsapp/webhook` | Parámetros `hub.mode`, `hub.verify_token` y `hub.challenge`. Respuesta 200 con el challenge como texto y 403 ante verificación inválida. |
| `POST /api/v1/whatsapp/webhook` | Header `X-Hub-Signature-256`, sobre JSON y ejemplo ficticio. Respuesta 200 con `{"received":true}`, 400 por sobre inválido, 403 por firma inválida y 503 por indisponibilidad. El 200 confirma la admisión o el acuse del evento según su tipo. |

**DoD de QA para un cambio HTTP**

- [ ] Abrir la UI y obtener el JSON generado en un entorno de prueba. Localizar la operación por método y ruta.
- [ ] Comparar seguridad, parámetros, cuerpo, respuestas y referencias de modelos con el controlador y sus pruebas HTTP.
- [ ] Verificar que ejemplos y DTOs de salida excluyen secretos y datos reales. Registrar la ruta probada y la evidencia en el RFC. Una operación sin documentación Swagger queda pendiente de aprobación.

## 16. Tenants y perfiles

Resolver cada entrada mediante coincidencia exacta del `phone_number_id` de Meta con un tenant activo. La sesión se identifica por `(tenantId, phoneNumber)`. Puntocode y RANDOM comparten un tenant y un número. Cada perfil conserva sus reglas comerciales y su contexto de calificación. Cuando se cambia de marca, abrir un contexto nuevo. Las capacidades opcionales, como el aviso administrativo por WhatsApp, se habilitan por configuración del tenant y se prueban tanto habilitadas como deshabilitadas.

## 17. Agentes y gobernanza

| Responsable | Entrega y criterio de revisión |
| --- | --- |
| `product_analyst` | PRD con problema, alcance, criterios observables y decisiones pendientes. |
| `tech_lead` | RFC con fases, rutas y archivos, puertos, datos, efectos, contratos OpenAPI y DoD. |
| `senior_backend` y `bug_fixer` | Implementación o corrección acotada, contratos y ejemplos Swagger actualizados, pruebas de comportamiento. |
| `data_engineer` | Migraciones y consultas compatibles con aislamiento, concurrencia y datos existentes. |
| `qa_engineer` | Ejecuta el DoD, contrasta OpenAPI con las respuestas observadas y registra evidencia. |
| `code_reviewer` | Comprueba fronteras, aislamiento y seguridad. Bloquea la aprobación de contratos HTTP incompletos en Swagger. |

El coordinador registra estado, evidencia y relevo. Toda excepción arquitectónica debe identificar la regla, el alcance y el motivo en una enmienda a esta Constitución. El detalle operativo del equipo está en [AGENTS.md](AGENTS.md).

## Checklist de pull request

- [ ] Las dependencias respetan las capas y los límites de módulo. La configuración y los datos pertenecen al tenant correcto.
- [ ] Las entradas se validan, los errores son explícitos y las respuestas excluyen campos sensibles.
- [ ] Para cambios HTTP, Swagger UI y el documento OpenAPI reflejan los contratos aprobados y probados.
- [ ] Las migraciones y los efectos externos tienen pruebas de compatibilidad, idempotencia y recuperación cuando aplican.
- [ ] Pasó `npm run verify` y el RFC identifica los controles ejecutados y los pendientes.
