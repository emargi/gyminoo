# Gymino — deployment

Docker Compose brings up three services:

- **frontend** — nginx serving the built React app; `/api/` and `/admin/` are proxied to Django on the same origin (no CORS, session cookies just work)
- **backend** — Django + DRF behind gunicorn; runs migrations on start
- **db** — PostgreSQL 17 with a named volume (`pgdata`)

## Run on the server

If `docker compose version` fails and only `docker-compose` (v1) exists:

```bash
docker-compose up -d --build
docker-compose exec backend python manage.py createsuperuser
docker-compose logs -f backend
```

(or install the V2 plugin: `sudo apt-get install -y docker-compose-plugin`
and use `docker compose` from then on.)

```bash
# 1. get the code there (git clone or scp), cd into gymino/
cd gymino

# 2. create the deploy env from the template
cp .env.example .env
nano .env        # set DJANGO_SECRET_KEY, POSTGRES_PASSWORD,
                 # and replace SERVER_IP with the server's IP

# 3. build and start
docker compose up -d --build

# 4. create the admin account (phone login for the admin panel)
docker compose exec backend python manage.py createsuperuser
```

Open **http://SERVER_IP:8080** — the app, and the admin panel at
**http://SERVER_IP:8080/admin/**.

### Useful commands

```bash
docker compose logs -f backend      # watch Django logs
docker compose restart backend      # after .env changes
docker compose down                 # stop (data kept in the volume)
docker compose down -v              # stop AND wipe the database
docker compose exec db psql -U gymino_user -d gymino   # psql shell
```

### After you get a domain

1. `.env`: replace every `http://SERVER_IP:8080` with `https://your-domain`
2. `DJANGO_DEBUG=0` and add the domain to `DJANGO_ALLOWED_HOSTS`
3. Put a TLS-terminating reverse proxy in front (Caddy/nginx) or map
   port 80/443, then `docker compose up -d --build`

Share links (`/p/<token>`) are generated from `FRONTEND_ORIGIN`, so
they follow the domain automatically.

## Notes

- `DJANGO_DEBUG=1` is fine for the first test run; switch to `0`
  before showing it to real users (and keep a strong `SECRET_KEY`).
- Local development still works the old way: `backend/.env` and
  `frontend/.env` keep the localhost values (see their `.example` files).
- The OTP code is the fixed stub `1234` until a real SMS provider
  is wired up (`backend/.env`: `OTP_STUB` in settings).