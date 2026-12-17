FROM python:3.14-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

# Wait for the database port to answer (works on old compose v1,
# which cannot gate on container health), then migrate and serve.
CMD ["sh", "-c", "until python -c \"import os,socket; socket.create_connection((os.environ.get('POSTGRES_HOST','db'), int(os.environ.get('POSTGRES_PORT','5432'))), 2)\" 2>/dev/null; do echo waiting for db...; sleep 1; done; python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 3 --timeout 60"]