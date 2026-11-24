# RFC · <ID y nombre>

**Estado** · <Propuesto, aprobado o implementado>

**PRD** · <Enlace y criterios aplicables>

## 1. Visión y fases de implementación

Describí el objetivo técnico, el flujo actual, la decisión frente a una alternativa y el resultado de cada fase. Indicá qué existe en el código y qué se propone.

## 2. Estructura del módulo

Mostrá el árbol de archivos afectados y propuestos. Indicá responsabilidades, dependencias entre proveedores y límites de tenant.

## 3. Modelo de datos y estados

Documentá entidades, campos con tipos y restricciones, claves, índices y transiciones. Para persistencia, incluí migraciones, compatibilidad con datos existentes y límites de transacción.

## 4. Contratos de API

| Método | Ruta | Autenticación y alcance | Entrada | Salida y errores |
| --- | --- | --- | --- | --- |
| | | | | |

## 5. Eventos y efectos externos

| Evento o efecto | Disparador | Consumidor | Identidad, reintentos y fallos |
| --- | --- | --- | --- |
| | | | |

## 6. Decisiones abiertas, despliegue y recuperación

Indicá riesgos, decisiones pendientes, responsables y su impacto. Describí el orden de despliegue, señales de operación y recuperación ante fallos. Indicá cuando una sección técnica no aplique.

## 7. Plan de implementación atómico y DoD

Repetí este bloque para cada fase. Vinculá cada AC del PRD o criterio de la corrección con al menos una prueba.

### Fase 1 · <Resultado de la fase>

**Tareas**

- [ ] **T-1.1** · <Responsable, archivos o símbolos, entregable y dependencias>.

**DoD para QA**

- [ ] **QA-1.1** · AC-1 · <Manual o automatizada>.
  - **Preparación** · <Entorno, datos de prueba y estado inicial>.
  - **Acción** · <Comando o acciones concretas en orden>.
  - **Resultado esperado** · <Comportamiento verificable>.
  - **Resultado y evidencia** · Pendiente. Registrá fecha, resultado real y salida, reporte o captura. Si falla o queda bloqueado, dejá abierta la casilla y anotá el motivo.
