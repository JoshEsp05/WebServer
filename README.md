# Servidor Personal antiX

Servidor casero de monitoreo montado sobre **antiX Linux** en un portátil HP (Intel Celeron N3050, 2 GB RAM, HDD de 500 GB). Ofrece una página web local con paneles de monitoreo de red y de sistema, accesible desde cualquier dispositivo de la red doméstica mediante un nombre mDNS.

## Arquitectura general

```text
Navegador (PC / móvil)
        |
        v
   Nginx (puerto 80)
   |-- /              -> página personal estática
   |-- /darkstat/     -> proxy inverso + auth básica -> Darkstat (127.0.0.1:667)
   `-- /beszel/       -> proxy inverso + WebSocket -> Beszel Hub (127.0.0.1:8090)
                              |
                              `-- Beszel Agent (127.0.0.1:45876)
```

- **Nginx** es el único punto de entrada. Recibe las peticiones y las reenvía a los servicios internos.
- **Darkstat** y **Beszel Hub** escuchan solo en `127.0.0.1`, de modo que no son accesibles directamente desde la red; todo pasa por Nginx.
- **mDNS (Avahi)** publica el nombre `monitoreo.local` (ejemplo) para no depender de la IP.

## Servicios

### Nginx
Servidor web y proxy inverso. Sirve la página principal estática y enruta las subrutas `/darkstat/` y `/beszel/` hacia los servicios internos. Gestionado por **runit**.

- Configuración del sitio: `/etc/nginx/sites-available/darkstat`
- Enlace activo: `/etc/nginx/sites-enabled/darkstat`
- Servicio runit: `/etc/sv/nginx`

### Darkstat
Monitor de tráfico de red en tiempo real. Captura paquetes en la interfaz inalámbrica y sirve estadísticas por HTTP en el puerto `667`. Se ejecuta en modo solo local (`127.0.0.1`) y se protege con autenticación básica a través de Nginx.

- Configuración: `/etc/darkstat/init.cfg`
- Servicio runit: `/etc/sv/darkstat`
- Acceso: `http://monitoreo.local/darkstat/` (requiere usuario y contraseña)

### Beszel
Plataforma de monitoreo de sistema (CPU, RAM, disco, red, etc.). Se compone de dos piezas:

- **Beszel Hub**: panel web y API. Escucha en `127.0.0.1:8090`. Servicio runit: `/etc/sv/beszel-hub`. Se le pasó la variable `APP_URL` para que genere correctamente las rutas bajo `/beszel/`.
- **Beszel Agent**: recolector de métricas del sistema local. Escucha en el puerto `45876` y se conecta al Hub. Servicio runit: `/etc/sv/beszel-agent`, con variables en `/etc/beszel-agent.env`.

Acceso: `http://monitoreo.local/beszel/` (tiene su propio sistema de inicio de sesión).

### Avahi (mDNS)
Publica el nombre `monitoreo.local` en la red local para resolverlo a la IP actual de la máquina sin necesidad de configurar DNS manualmente en los clientes.

- Servicio runit: `/etc/sv/avahi-daemon`

### Panel de estado
Script en `/usr/local/bin/status-check.sh` que comprueba Nginx, Darkstat y Beszel, y escribe `/var/www/html/status.json`. La página principal lee ese JSON y muestra tarjetas verdes/rojas con el estado de cada servicio.

- Programado con cron cada 5 minutos.
- Se puede forzar manualmente con el alias `refresh-status`.

## Página principal

Archivo `index.html` servido por Nginx desde `/var/www/html`. Incluye:

- Tarjetas de acceso a Darkstat y Beszel.
- Panel de estado que lee `status.json` y se refresca automáticamente cada minuto.
- Diseño responsive con tema oscuro.

El código fuente de la página vive en el repositorio de GitHub y se despliega en `/var/www/html` mediante `git pull`.

## Flujo de trabajo con Git

1. Editar los archivos en `~/mi-pagina`.
2. `git add` + `git commit` + `git push`.
3. Un hook `post-commit` sincroniza automáticamente `/var/www/html` con `git pull`.

## Comandos útiles

| Comando | Descripción |
|---------|-------------|
| `monitor` | Abre la página principal en el navegador |
| `status` | Muestra el estado de Nginx, Darkstat y Beszel |
| `refresh-status` | Fuerza la actualización de `status.json` |

## Gestión de servicios (runit)

Los servicios se gestionan con `sv`:

```bash
sudo sv status nginx
sudo sv restart nginx
sudo sv status beszel-hub
sudo sv status beszel-agent
```

Darkstat, Beszel Hub y Beszel Agent tienen enlaces en `/etc/runit/runsvdir/current/` para arrancar automáticamente al iniciar el sistema.

## Estructura de directorios relevante

```text
/etc/nginx/sites-available/darkstat   Configuración del sitio Nginx
/etc/sv/nginx/run                     Servicio runit de Nginx
/etc/sv/darkstat/run                  Servicio runit de Darkstat
/etc/sv/beszel-hub/run                Servicio runit de Beszel Hub
/etc/sv/beszel-agent/run              Servicio runit de Beszel Agent
/etc/sv/avahi-daemon/run              Servicio runit de Avahi
/usr/local/bin/status-check.sh        Script de comprobación de estado
/var/www/html/                        Raíz web servida por Nginx
~/mi-pagina/                          Repositorio local de la página
```

## Notas

- La IP de la máquina puede cambiar (DHCP); por eso se usa un nombre mDNS en lugar de una IP fija.
- En este documento se usa `monitoreo.local` como ejemplo; sustitúyelo por el nombre real configurado en Avahi.
- Los servicios internos (Darkstat y Beszel) escuchan solo en `127.0.0.1` para no quedar expuestos directamente en la red.
- No se incluyen credenciales, tokens ni direcciones IP concretas en este documento.
