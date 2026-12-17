# Gymino Backend

Django + DRF API for the Gymino plan builder. PostgreSQL, session auth,
phone + OTP login (fixed code `1234` until a real SMS panel is wired).

## Run

```powershell
cd E:\Projects\gymino\backend
.\.venv\Scripts\python.exe manage.py runserver localhost:8010
```

The frontend expects the API at `http://localhost:8010`
(`frontend/.env` → `VITE_API_BASE`).

## Accounts

- Users log in with phone + OTP. No passwords.
- OTP code is the fixed stub `1234` (settings `OTP_STUB`).
- Admin panel: `http://localhost:8010/admin/`
  - staff phone: `09120000000`, password `admin123`
  - staff accounts are `Account` rows with `is_staff` / `is_superuser`.

## API

| Method | Path | Notes |
|---|---|---|
| POST | `/api/auth/request-otp/` | `{phone}` → issues OTP |
| POST | `/api/auth/verify-otp/` | `{phone, code}` → logs in, sets session |
| POST | `/api/auth/signup/` | `{firstName, lastName, phone, code}` |
| GET | `/api/auth/me/` | current user or `null` |
| POST | `/api/auth/logout/` | clears session |
| GET | `/api/plans/` | own plans (`?kind=workout\|nutrition`) |
| POST | `/api/plans/` | create; body `{data: <plan document>}` |
| GET/PUT/DELETE | `/api/plans/<id>/` | owner only |
| POST | `/api/plans/<id>/publish/` | toggle publish, returns `shareUrl` |
| GET | `/api/plans/shared/<token>/` | public read, no auth |

Plan documents are stored verbatim as JSONB (`data`), keeping the exact
camelCase shape the frontend uses. Flat columns (`title`, `kind`,
`is_published`, …) are synced on write for the admin panel.

## Models

- `accounts.Account` — phone-unique user (`AbstractBaseUser`), OTP only.
- `accounts.OtpCode` — one live code per phone, TTL 5 minutes.
- `plans.Plan` — owner, kind, JSONB `data`, `published_token`.

## CORS

`CORS_ALLOWED_ORIGINS` covers the Vite dev/preview ports;
`CORS_ALLOW_CREDENTIALS = True` so the session cookie works cross-origin.
CSRF is skipped for `/api/` via `SafeSessionAuth` (owner-scoped writes).
