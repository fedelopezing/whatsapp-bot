# Configuración Apache + HTTPS Automático (`bot.puntocode.com.py`)

Archivos de referencia para el VPS en **Linode (CentOS 7)** con **Apache (`httpd`)** y **Certbot (Let's Encrypt)** haciendo *reverse proxy* hacia el bot NestJS en el puerto `3005` (`PORT=3005`).

## Archivos

- `bot.puntocode.com.py.conf`: VirtualHost en puerto `80`. Permite la validación HTTP-01 de Let's Encrypt (`/.well-known/acme-challenge/`) y redirige el resto a HTTPS.
- `bot.puntocode.com.py-le-ssl.conf`: VirtualHost en puerto `443` con SSL de Let's Encrypt y *reverse proxy* a `http://127.0.0.1:3005/`.

---

## Pasos de instalación en el VPS

### 1. Configurar DNS
En el panel DNS de `puntocode.com.py`:
- Crear un registro **`A`**:
  - **Host / Nombre:** `bot`
  - **Valor:** IP IPv4 del VPS en Linode
  - **TTL:** `300`

Verificar propagación (IPv4 e IPv6):
```bash
getent ahostsv4 bot.puntocode.com.py
getent hosts bot.puntocode.com.py
```

### 2. Firewall y SELinux (CentOS 7)
Habilitar HTTP/HTTPS y permitir que Apache se conecte al puerto local `3005`:
```bash
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload

sudo setsebool -P httpd_can_network_connect 1
```

### 3. Copiar VirtualHost HTTP y emitir certificado
1. Copiar `bot.puntocode.com.py.conf` a `/etc/httpd/conf.d/bot.puntocode.com.py.conf`.
2. Verificar sintaxis y recargar Apache:
   ```bash
   sudo apachectl configtest
   sudo systemctl reload httpd
   ```
3. Emitir el certificado con Certbot:
   ```bash
   sudo certbot certonly --apache -d bot.puntocode.com.py
   ```
   *(Si preferís que Certbot genere el archivo SSL solo, podés usar `sudo certbot --apache -d bot.puntocode.com.py`; usando `certonly` luego copiás directamente `bot.puntocode.com.py-le-ssl.conf`).*

### 4. Activar VirtualHost HTTPS
Copiar `bot.puntocode.com.py-le-ssl.conf` a `/etc/httpd/conf.d/bot.puntocode.com.py-le-ssl.conf`, validar y recargar:
```bash
sudo apachectl configtest
sudo systemctl reload httpd
```

### 5. Verificar renovación automática
Probar renovación en seco:
```bash
sudo certbot renew --dry-run
```

Si `sudo systemctl list-timers | grep certbot` no muestra un timer activo, agregar cron diario:
```bash
echo "30 3 * * * root certbot renew --quiet --post-hook 'systemctl reload httpd'" | sudo tee /etc/cron.d/certbot-renew
```
