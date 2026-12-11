# stories.facupresa.com — MD Stories editor detrás de Cloudflare Access (faku-org/mdstories)
# Backend: systemd mdstories-render.service on 127.0.0.1:4181 (Bun + Playwright), igual que mdstories.wefaber.net.
#
# Auth: NO hay basic auth acá. La puerta es Cloudflare Access en el borde (app para todo el host,
# con bypass por path para /codemode/*, /render, /f/* y /health, que siguen con bearer/UUID en la app).
# Como Access vive en el borde, el origen solo acepta tráfico que pasó por Cloudflare: el `geo`
# $stories_from_cf (en /etc/nginx/conf.d/stories-cf-geo.conf) matchea $realip_remote_addr —la IP del
# edge antes de la reescritura real_ip global— contra los rangos de Cloudflare
# (https://www.cloudflare.com/ips-v4 e ips-v6, en snippets/cloudflare-ranges.conf).
# Un hit directo a la IP del VPS no matchea y recibe 403. Al renovar rangos: regenerar y reload.

server {
    listen 167.114.2.210:80;
    listen [2607:5300:205:200::716d]:80;
    server_name stories.facupresa.com;
    return 301 https://$host$request_uri;
}

server {
    listen 167.114.2.210:443 ssl;
    listen [2607:5300:205:200::716d]:443 ssl;
    server_name stories.facupresa.com;

    ssl_certificate     /etc/letsencrypt/live/stories.facupresa.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/stories.facupresa.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Solo tráfico que llegó vía un edge de Cloudflare (ver header del archivo).
    if ($stories_from_cf = 0) {
        return 403;
    }

    # Markdown payloads: the app rejects anything over 200 KB.
    client_max_body_size 2m;

    # Agents: bypassed in Access; bearer checked by the app.
    location /codemode/ {
        proxy_pass http://127.0.0.1:4181;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 180s;
    }

    # Bearer-checked render endpoint: bypassed in Access, same as /codemode/.
    location = /render {
        proxy_pass http://127.0.0.1:4181;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 180s;
        proxy_send_timeout 180s;
    }

    # Rendered files: UUID names, expire in 24 h (app-side).
    location /f/ {
        proxy_pass http://127.0.0.1:4181;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /health {
        proxy_pass http://127.0.0.1:4181;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }

    location / {
        proxy_pass http://127.0.0.1:4181;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # A multi-page render can take ~20 s; keep the socket open well past that.
        proxy_read_timeout 180s;
        proxy_send_timeout 180s;
    }
}
