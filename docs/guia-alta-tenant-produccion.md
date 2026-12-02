# Guía operativa: Alta de un nuevo Tenant en Producción

Paso a paso para conectar un nuevo negocio (número de WhatsApp Business) al motor multi-tenant en producción (`https://bot.puntocode.com.py`) usando el mismo despliegue y la App de Meta **Puntocode**.

---

## 0. Prerrequisitos con el cliente

Antes de registrar el número en Meta, confirmá con el cliente:

1. **Exclusividad del número en Cloud API:**
   - Un número conectado a **WhatsApp Cloud API** deja de funcionar en la app de WhatsApp / WhatsApp Business del celular.
   - Si el cliente necesita seguir usando su número actual en el teléfono, debe adquirir un **chip nuevo** exclusivo para el bot.
2. **Seguridad (2FA) de redes sociales:**
   - Si va a migrar su número actual y lo usa para recibir códigos de verificación en dos pasos **por WhatsApp** (Instagram / Facebook), debe cambiar primero ese método a **SMS, correo o app autenticadora**.
3. **Número libre en Meta Business:**
   - Si el número estaba conectado a una Página de Facebook, cuenta de Instagram o en *Cuentas de mensajes* de otro portfolio del cliente, hay que **desvincularlo primero** desde su configuración; de lo contrario Meta mostrará *"La cuenta ya está añadida a otro negocio"*.
4. **Datos del negocio para el `systemPrompt`:**
   - Nombre comercial y `slug` (identificador único en minúsculas y guiones, ej. `clinica-ejemplo`).
   - Lista real de servicios/productos, precios autorizados, ubicación y horarios.
   - Tono deseado y datos mínimos que el bot debe pedir antes de derivar (ej. nombre, servicio, día/horario).
   - Destinatarios de aviso de handoff: `notificationEmails` y `notificationWhatsapp`.

---

## 1. Agregar y registrar el número en Meta (Portfolio de Puntocode)

> [!TIP]
> Conviene centralizar las cuentas de WhatsApp dentro del **portfolio comercial de Puntocode**. Así reutilizás la misma App, el mismo Webhook y el mismo token global (`WHATSAPP_ACCESS_TOKEN` del `.env`), sin generar credenciales por cliente.

1. Ingresá a **Configuración del negocio**: [`business.facebook.com/settings`](https://business.facebook.com/settings) *(no desde `adsmanager.facebook.com`)*.
2. Arriba a la izquierda, seleccioná el **portfolio de Puntocode**.
3. En [`developers.facebook.com`](https://developers.facebook.com), abrí tu App de producción (`puntocode-wa-bot`):
   - Entrá a **Casos de uso** > **Conecta con los clientes a través de WhatsApp** (en el menú izquierdo o en el Panel).
   - En **Configuración de la API** (*API Setup*) / **Registrar tu número de teléfono de WhatsApp**, agregá el número nuevo eligiendo **Crear una cuenta de WhatsApp** *(no uses "Link a WhatsApp Business Account" ni "Request", porque corresponden a la app móvil o a acceso de socios)*.
4. Completá la verificación con el código de **6 dígitos** por SMS o llamada.
   - *Si aparece `"Código de verificación enviado demasiado rápido"`:* esperá **5 a 15 minutos** sin tocar *Reenviar código* y volvé a intentarlo una sola vez.
5. Verificá que el bloque del nuevo cliente quede así:
   - Estado del número: **Registrado** (verde).
   - Switch **Suscribirse a webhooks**: **Activado** (azul).
   - Copiá el **Identificador del número de teléfono** (`phoneNumberId`, solo dígitos).

---

## 2. Asignar permisos al Usuario del Sistema (Token global)

Como cada cliente nuevo genera su propia cuenta de WhatsApp (WABA) dentro de tu portfolio, tenés que darle acceso al *System User* del token de producción:

1. En [`business.facebook.com/settings`](https://business.facebook.com/settings) (portfolio de **Puntocode**), andá a **Usuarios > Usuarios del sistema**.
2. Seleccioná el usuario del sistema que generó el `WHATSAPP_ACCESS_TOKEN` de producción.
3. Hacé clic en **Asignar activos** > **Cuentas de WhatsApp**.
4. Marcá la nueva cuenta de WhatsApp del cliente y activale **Control total / Administrar**.
5. Guardá los cambios.

> [!IMPORTANT]
> Si omitís este paso, el servidor recibirá los mensajes entrantes por webhook, pero Meta rechazará las respuestas salientes por falta de permisos sobre ese `phoneNumberId`.

---

## 3. Verificar el Webhook de la App

1. En [`developers.facebook.com`](https://developers.facebook.com) > tu App `puntocode-wa-bot` > **Casos de uso** > **Conecta con los clientes a través de WhatsApp** > **Configuración**:
2. Confirmá que:
   - **URL de devolución de llamada:** `https://bot.puntocode.com.py/api/v1/whatsapp/webhook`
   - **Campo `messages`:** marcado como **Suscrito**.

---

## 4. Dar de alta el Tenant en el Backend

Enviá un `POST` a `/api/v1/admin/tenants` (por `curl`, Postman o Swagger en `https://bot.puntocode.com.py/api/v1/docs`) usando el `ADMIN_API_KEY` de producción en el header `x-api-key`.

### Ejemplo con 1 solo perfil (flujo estándar)

Con 1 perfil, el bot entra directo al `systemPrompt` sin mostrar menú de botones y podés dejar `explicitKeywords: []` y `domainKeywords: []` vacíos:

```bash
curl -X POST https://bot.puntocode.com.py/api/v1/admin/tenants \
  -H "Content-Type: application/json" \
  -H "x-api-key: <TU_ADMIN_API_KEY_PROD>" \
  -d '{
    "slug": "negocio-ejemplo",
    "name": "Negocio Ejemplo",
    "phoneNumberId": "1059283749283",
    "displayPhoneNumber": "595981000000",
    "aiModel": "openrouter/free",
    "handoffTtlHours": 24,
    "notificationEmails": ["contacto@ejemplo.com"],
    "notificationWhatsapp": "595981999888",
    "isActive": true,
    "profiles": [
      {
        "id": "principal",
        "name": "Negocio Ejemplo",
        "buttonTitle": "Consultar",
        "isDefault": true,
        "explicitKeywords": [],
        "domainKeywords": [],
        "initialGreeting": "¡Hola! Bienvenido a *Negocio Ejemplo*.\n\nContanos en qué te podemos ayudar hoy.",
        "systemPrompt": "Sos el asistente virtual oficial de Negocio Ejemplo.\n\nInformación comercial real que podés compartir:\n- Servicio A: Gs. 100.000\n- Ubicación: Ciudad, Paraguay.\n\nTono y estilo para WhatsApp:\n- Español natural de Paraguay, cálido y cercano.\n- Mensajes cortos (2 a 4 líneas), usando un solo asterisco (*texto*) para negritas.\n\nObjetivo de la conversación:\n1. Responder consultas usando únicamente la información autorizada.\n2. Pedir de forma natural (1 o 2 datos por mensaje) nombre, servicio deseado y horario preferido.\n\nReglas estrictas:\n- NO inventes precios, promociones ni disponibilidad.\n- Cuando ya tengas todos los datos necesarios del cliente, despedite amablemente indicando que el equipo se comunicará en breve y agregá exactamente [HANDOFF_READY] al final de tu mensaje (el sistema lo oculta al cliente y dispara la derivación)."
      }
    ]
  }'
```

### Notas sobre campos opcionales y edición
- **`whatsappAccessToken` y `aiApiKey`:** si los omitís, el tenant usa automáticamente los tokens globales del `.env`. Solo envialos si el cliente usa credenciales propias de Meta u OpenRouter.
- **2 o más perfiles:** si el cliente tiene múltiples áreas/marcas bajo el mismo número, agregá más objetos en `profiles`, completá `explicitKeywords` / `domainKeywords` y definí `welcomeBody` / `welcomeFooter` (`buttonTitle` admite hasta 20 caracteres).
- **Actualizar sin downtime:** una vez creado, podés ajustar `systemPrompt`, `aiModel`, `notificationEmails`, `notificationWhatsapp` o `isActive` en cualquier momento con:
  - `GET https://bot.puntocode.com.py/api/v1/admin/tenants` (para obtener el UUID del tenant)
  - `PATCH https://bot.puntocode.com.py/api/v1/admin/tenants/<TENANT_UUID>`

---

## 5. Prueba final en producción

1. Desde un teléfono distinto, enviá `"Hola"` por WhatsApp al número nuevo.
2. Confirmá que responde con el tono e información del nuevo tenant (sin mezclar contexto de otros tenants).
3. Completá los datos de una consulta de prueba para verificar que llega el aviso de **handoff** al correo (`notificationEmails`) y/o al WhatsApp (`notificationWhatsapp`) configurado.

---

## Solución rápida de problemas comunes

| Síntoma | Causa probable | Qué revisar |
| --- | --- | --- |
| *"La cuenta ya está añadida a otro negocio"* | El número sigue vinculado a una Página, Instagram o *Cuentas de mensajes* en otro portfolio | Desvincularlo en el portfolio anterior (`Cuentas > Páginas` / `Cuentas vinculadas` / `Cuentas de mensajes`) |
| *"Código de verificación enviado demasiado rápido"* | Rate limit de Meta por reintentos seguidos | Esperar 5–15 minutos sin tocar *Reenviar código* |
| Llega el webhook al server, pero el bot no contesta | El *System User* no tiene asignada la nueva WABA | Ir a `business.facebook.com/settings` > *Usuarios del sistema* > *Asignar activos* |
| El bot no recibe los mensajes entrantes | Falta activar el toggle del webhook en la WABA nueva o falta `messages` | Confirmar switch **Suscribirse a webhooks** encendido y `phoneNumberId` exacto en el tenant |
| HTTP `409 Conflict` al hacer `POST` | Ya existe un tenant con ese `slug` o `phoneNumberId` | Consultar `GET /api/v1/admin/tenants` y actualizar con `PATCH` si corresponde |
