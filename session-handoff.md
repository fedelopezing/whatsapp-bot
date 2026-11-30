# Relevo de sesión

## Current Objective

`DEP-001` completado: se configuró el workflow de despliegue a Linode en `.github/workflows/deploy.yml` junto con `ecosystem.config.js` y el script `typeorm:run:prod` en `package.json`, verificado con `npm run verify` (13 suites, 73 pruebas).

## Files

- `.github/workflows/deploy.yml` — Workflow `Deploy Backend NestJS to Linode` (`push` a `main` y `workflow_dispatch`, build, rsync vía `easingthemes/ssh-deploy@v5.1.0`, migraciones y `pm2 reload`).
- `ecosystem.config.js` — Configuración PM2 para `dist/main.js` (`puntocode-whatsapp-bot`, modo `fork`, logs en `logs/`).
- `package.json` — Script `typeorm:run:prod` (`typeorm migration:run -d dist/database/data-source.js`).
- `feature_list.json`, `progress.md` — Registro de `DEP-001` y evidencia de verificación.

## Blockers

Para ejecutar el despliegue en GitHub Actions es necesario tener cargados los secrets del repositorio (`SSH_PRIVATE_KEY`, `SSH_HOST`, `SSH_USER`, `SSH_PORT`, `TARGET_DIR`) y el `.env` de producción en el servidor Linode. Para el ensayo piloto (`BOT-001` Fase 4) siguen pendientes: confirmar el `phone_number_id` definitivo en Meta y los destinatarios de aviso finales.

## Recommended Next Step

Configurar los secrets en GitHub (`Settings > Secrets and variables > Actions`) y disparar `Deploy Backend NestJS to Linode` manualmente (`workflow_dispatch`) o mediante push a `main`.
