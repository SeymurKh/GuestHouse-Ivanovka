#!/bin/bash
# Ручной деплой GuestHouse-Ivanovka.
# ВАЖНО: на сервере используется /opt/deploy-guesthouse.sh (его вызывает GitHub Actions).
# Этот скрипт — безопасный эквивалент: сохраняет production .env и перезапускает PM2 с новым конфигом.
set -euo pipefail

REPO_DIR=/opt/guesthouse
ENV_FILE=/opt/guesthouse.env

echo "🚀 Deploy started: $(date -u)"

cd "$REPO_DIR"

# 1. Сохранить текущий .env (на случай, если /opt/guesthouse.env недоступен)
if [ -f .env ]; then
  cp -a .env /tmp/guesthouse.env.current
  echo "  .env -> /tmp/guesthouse.env.current"
fi

# 2. Обновить код
git fetch origin main
git reset --hard origin/main

# 3. Восстановить production .env (в репозитории его больше нет)
if [ -f "$ENV_FILE" ]; then
  cp -a "$ENV_FILE" .env
elif [ -f /tmp/guesthouse.env.current ]; then
  cp -a /tmp/guesthouse.env.current .env
else
  echo "❌ Не найден $ENV_FILE — деплой остановлен" >&2
  exit 1
fi
chmod 600 .env

# 4. Сборка
npm ci
npm run build

# Next.js image-cache bug: один пустой файл в .next/cache/images ломает LRU-кэш,
# после чего каждое фото пересжимается на каждый запрос (медленно + скачки памяти).
find .next/cache/images -type f -size 0 -delete 2>/dev/null || true

# 5. Перезапуск (startOrReload применяет новые args/env из ecosystem.config.js)
pm2 startOrReload ecosystem.config.js --update-env || pm2 restart guesthouse
pm2 save

# 6. Прогрев кэша изображений через публичный домен (заодно заполняет кэш Cloudflare;
#    через 127.0.0.1 прогрев виден только origin, и каждый посетитель платит CF MISS)
npm run warm-images -- --base=https://roomguesthouse.com || echo "⚠️  warm-images завершился с ошибкой — продолжаем"

echo "✅ Deploy done: $(date -u)"
pm2 status guesthouse
