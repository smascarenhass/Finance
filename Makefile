# Sobe o ambiente dev em background (um comando e fica pronto)
start-dev:
	@./start-dev.sh

# Desenvolvimento: hot reload, logs no terminal (Ctrl+C para parar)
dev:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Produção: build estático do frontend na porta 80, sem hot reload
up:
	docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build

.PHONY: dev up start-dev
