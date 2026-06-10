#!/usr/bin/env sh
set -e

cd "$(dirname "$0")"

if docker compose version >/dev/null 2>&1; then
  COMPOSE_CMD="docker compose"
elif docker-compose version >/dev/null 2>&1; then
  COMPOSE_CMD="docker-compose"
else
  echo "Docker Compose is not available. Please install Docker Desktop or docker-compose." >&2
  exit 1
fi

echo "Removing existing docker compose containers..."
$COMPOSE_CMD -f docker-compose.yml down --remove-orphans

docker rm -f ai-english-words-backend >/dev/null 2>&1 || true

echo "Checking port 20004..."
if command -v lsof >/dev/null 2>&1; then
  if lsof -iTCP:20004 -sTCP:LISTEN -n -P >/dev/null 2>&1; then
    echo "Port 20004 is already in use. Please stop the process below and run this script again:" >&2
    lsof -iTCP:20004 -sTCP:LISTEN -n -P >&2
    exit 1
  fi
elif command -v ss >/dev/null 2>&1; then
  if ss -ltn | grep -q ':20004 '; then
    echo "Port 20004 is already in use. Please stop the process using it and run this script again." >&2
    ss -ltn | grep ':20004 ' >&2
    exit 1
  fi
elif command -v netstat >/dev/null 2>&1; then
  if netstat -an | grep -q '[.:]20004 .*LISTEN'; then
    echo "Port 20004 is already in use. Please stop the process using it and run this script again." >&2
    netstat -an | grep '[.:]20004 .*LISTEN' >&2
    exit 1
  fi
fi

echo "Starting docker compose..."
$COMPOSE_CMD -f docker-compose.yml up -d --build
$COMPOSE_CMD -f docker-compose.yml ps
