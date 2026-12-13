FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt \
    && groupadd --system flaremeter \
    && useradd --system --gid flaremeter --no-create-home flaremeter

COPY app.py .
COPY static/ static/
COPY templates/ templates/

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=3000
USER flaremeter

EXPOSE 3000

CMD ["sh", "-c", "exec gunicorn --bind \"0.0.0.0:${PORT:-3000}\" --workers 2 --threads 4 app:app"]
