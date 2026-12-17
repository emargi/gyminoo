"""
Gymino — Django settings.
PostgreSQL via gymino_user; DRF + CORS for the React frontend.

Everything deployment-specific is read from the environment
(`.env` locally, `env_file` in docker-compose on the server).
See `.env.example` next to this file.
"""

import os
from datetime import timedelta
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


# ---------- tiny .env loader (no extra dependency) ----------------

def _load_dotenv(path: Path) -> None:
    """Read KEY=VALUE lines into os.environ (existing env wins)."""
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


_load_dotenv(BASE_DIR / ".env")

env = os.environ.get


# ---------- core --------------------------------------------------

SECRET_KEY = env(
    "DJANGO_SECRET_KEY", "django-insecure-gymino-dev-key-change-before-production"
)

DEBUG = env("DJANGO_DEBUG", "1") == "1"

ALLOWED_HOSTS = [
    h
    for h in env(
        "DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,0.0.0.0,[::1]"
    ).split(",")
    if h
]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # third party
    "rest_framework",
    "corsheaders",
    # local
    "apps.accounts",
    "apps.plans",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# ---------- database: PostgreSQL ----------

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": env("POSTGRES_DB", "gymino"),
        "USER": env("POSTGRES_USER", "gymino_user"),
        "PASSWORD": env("POSTGRES_PASSWORD", "admin123"),
        "HOST": env("POSTGRES_HOST", "localhost"),
        "PORT": env("POSTGRES_PORT", "5432"),
    }
}

# Phone-number accounts are a custom user model (no password).
AUTH_USER_MODEL = "accounts.Account"

# The custom backend must be listed for get_user() to load it from
# session data. ModelBackend is kept only so the admin superuser works.
AUTHENTICATION_BACKENDS = [
    "apps.accounts.backends.PhoneAuthBackend",
    "django.contrib.auth.backends.ModelBackend",
]

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation."
        "UserAttributeSimilarityValidator"
    },
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {
        "NAME": "django.contrib.auth.password_validation."
        "CommonPasswordValidator"
    },
    {
        "NAME": "django.contrib.auth.password_validation."
        "NumericPasswordValidator"
    },
]

LANGUAGE_CODE = "fa-ir"
TIME_ZONE = "Asia/Tehran"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---------- CORS + frontend origin ----------

CORS_ALLOWED_ORIGINS = [
    o
    for o in env(
        "CORS_ORIGINS",
        "http://localhost:5173,http://localhost:4173,"
        "http://127.0.0.1:5173,http://127.0.0.1:4173",
    ).split(",")
    if o
]
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_HEADERS = True

# Where the React frontend runs (share links point here).
FRONTEND_ORIGIN = env("FRONTEND_ORIGIN", "http://localhost:4173").rstrip("/")

# ---------- DRF ----------

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "apps.accounts.auth.SafeSessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.AllowAny",
    ],
}

# ---------- gymino: phone-based auth ----------

# Fixed code until a real SMS provider is wired up.
OTP_STUB = "1234"

OTP_TTL_SECONDS = 300

SESSION_COOKIE_HTTPONLY = True
CSRF_TRUSTED_ORIGINS = [
    o
    for o in env(
        "CSRF_TRUSTED_ORIGINS",
        "http://localhost:5173,http://localhost:4173,"
        "http://127.0.0.1:5173,http://127.0.0.1:4173",
    ).split(",")
    if o
]

# Admin session a bit longer for convenience
SESSION_COOKIE_AGE = 60 * 60 * 24 * 14  # two weeks
