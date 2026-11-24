# RFC · HAR-003 · Formato, lint y verificación en GitHub Actions

**Estado** · Verificado en local, pendiente en GitHub Actions · 2026-11-23  
**Referencias** · [Constitución](../../../CONSTITUTION.md), [Arnés](../../../AGENTS.md) y [ARC-001](../ARC-001/rfc.md)

## 1. Alcance y criterios

Aplicar las mismas reglas de calidad a TypeScript en el escritorio y en GitHub Actions. El cambio abarca herramientas de desarrollo y ajustes mínimos de compilación que permitan verificar el código en transición de ARC-001. Se conservan los contratos HTTP, de persistencia y de proveedores.

| ID | Resultado observable |
| --- | --- |
| AC-1 | `format` y `format:check` aplican Prettier a `src/**/*.ts` con dos espacios, comillas simples, punto y coma, ancho de 80 columnas y LF. |
| AC-2 | `lint` y `lint:fix` usan ESLint flat config con las reglas recomendadas de JavaScript y TypeScript, compatibilidad con Prettier y `no-floating-promises`. Un error o warning hace fallar el chequeo. |
| AC-3 | Una instalación con `npm ci` desde un checkout aislado funciona sin el repositorio Astro y `npm run verify` comprueba formato, lint, tipos, Jest y compilación. |
| AC-4 | El workflow `Code Quality Check` ejecuta `quality-scan` en `ubuntu-latest` para push y PR hacia `main` o `develop`. Usa Node 22.15.1, caché de npm, `npm ci`, `NODE_ENV=test` y Jest con cobertura, `--ci` y `--maxWorkers=2`. |

## 2. Decisión e impacto

Versionar las configuraciones planas y fijar las dependencias de desarrollo a través de `package-lock.json`. Prettier se encarga del formato. ESLint usa información de tipos del proyecto para detectar promesas descartadas. El contrato local está en los scripts de `package.json`. El runner invoca los mismos controles, con una ejecución de Jest adaptada a CI. El workflow limita permisos a `contents: read` y agrupa ejecuciones concurrentes por ref. Las suites corren con servicios externos simulados.

La dependencia local `puntocode` enlaza con `../../Astro/puntocode`. Comprobar sus consumidores y retirar la declaración y el enlace del lockfile cuando la búsqueda confirme que el bot prescinde de ella. Registrar el estado de tipos y tests recibido de ARC-001 antes de los cambios. Si aparecen imports obsoletos por el traslado de archivos, actualizar únicamente referencias imprescindibles y documentar los errores restantes como bloqueos. Mantener las reglas activas ante fallos reales.

Cambian `package.json`, `package-lock.json`, las configuraciones de Prettier y ESLint, el workflow de GitHub Actions y los archivos TypeScript que requieran normalización o correcciones mínimas. Las reglas del arnés y la Constitución describen los comandos de la puerta de calidad.

## 3. Plan por fases y DoD

### Fase 1 · Herramientas y baseline

- [x] **T-1.1** · `senior_backend` registra el baseline de ARC-001, comprueba usos de `puntocode` y actualiza el manifiesto y el lockfile. Dependencias: ninguna.
- [x] **T-1.2** · `senior_backend` incorpora los archivos de configuración, los cinco scripts y la normalización de TS. Depende de T-1.1.

**DoD para QA**

- [x] **QA-1.1** · AC-1, AC-2 y AC-3 · Automatizada.
  - **Preparación** · Área aislada con los archivos propuestos, sin una copia del repositorio Astro ni credenciales reales.
  - **Acción** · Ejecutá `npm ci` y `npm run verify`. Compará cualquier fallo con el baseline registrado.
  - **Resultado esperado** · La instalación usa el lockfile y pasan formato, lint, tipos, Jest y compilación. Si ARC-001 impide verificar el resultado, conservá la evidencia y mantené abierta la casilla.
  - **Resultado y evidencia** · En una copia aislada con Node 22.23.4, `npm ci --offline` instaló 814 paquetes. `npm run verify` pasó con 57 pruebas en 12 suites y 66,89 % de cobertura de líneas. Los 78 archivos TypeScript coincidieron byte a byte con el workspace después de los controles. `npm ci --dry-run --offline` también pasó con el lockfile final.
- [x] **QA-1.2** · AC-1 · Prueba negativa automatizada.
  - **Preparación** · Agregá un TypeScript temporal y deliberadamente mal formateado dentro de `src/` en el área aislada.
  - **Acción** · Ejecutá `npm run format:check`, corregí el archivo con Prettier y repetí el chequeo.
  - **Resultado esperado** · El chequeo falla por el archivo de prueba y pasa tras corregirlo.
  - **Resultado y evidencia** · `npm run format:check` salió con código 1 e identificó `quality-check-probe.ts`. Después de aplicar Prettier al archivo salió con código 0.
- [x] **QA-1.3** · AC-2 · Prueba negativa automatizada.
  - **Preparación** · Agregá un TypeScript temporal con una llamada que devuelve una promesa sin await ni manejo de resultado.
  - **Acción** · Ejecutá `npm run lint`. Corregí el ejemplo para esperar la promesa y ejecutá lint otra vez.
  - **Resultado esperado** · El primer lint falla con `no-floating-promises` y el segundo pasa.
  - **Resultado y evidencia** · `npm run lint` salió con código 1 y reportó `@typescript-eslint/no-floating-promises`. Al esperar la promesa salió con código 0.

### Fase 2 · Integración continua

- [x] **T-2.1** · `senior_backend` configura GitHub Actions con los disparadores, concurrencia, permisos, Node y comandos de AC-4. Depende de T-1.2.
- [x] **T-2.2** · El coordinador revisa alcance del workflow, permisos, comandos compartidos y cambios de baseline. Depende de T-2.1.

**DoD para QA**

- [x] **QA-2.1** · AC-4 · Revisión local.
  - **Preparación** · Workflow propuesto y comandos disponibles en `package.json`.
  - **Acción** · Validá la sintaxis y comprobá el job, los eventos, las ramas, el grupo de concurrencia, permisos, versión de Node, caché, entorno y argumentos de Jest.
  - **Resultado esperado** · La configuración cumple AC-4 e invoca los controles acordados.
  - **Resultado y evidencia** · YAML válido. Los cinco comandos coinciden en nombre, orden y argumentos con `npm run verify`. Eventos, ramas, permisos, entorno, concurrencia, Node y caché coinciden con AC-4.
- [ ] **QA-2.2** · AC-4 · Ejecución en GitHub Actions.
  - **Preparación** · La revisión local pasó y existe un push o PR autorizado sobre una rama objetivo.
  - **Acción** · Abrí el run de `Code Quality Check` y revisá `quality-scan`, desde la instalación hasta el reporte de cobertura.
  - **Resultado esperado** · El job se dispara para la rama aplicable y termina con todos los pasos aprobados, incluida la cobertura.
  - **Resultado y evidencia** · Pendiente hasta un push o PR autorizado. Guardar enlace al run y el SHA verificado.
