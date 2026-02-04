#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

echo "▶ Subindo ambiente de desenvolvimento..."
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d

echo ""
echo "✔ Ambiente pronto."
echo ""
echo "  Frontend:  http://localhost:8080  (ou http://localhost:5173)"
echo "  Backend:   http://localhost:8000"
echo ""
echo "  Logs:      docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f"
echo "  Parar:     docker compose -f docker-compose.yml -f docker-compose.dev.yml down"
echo ""
