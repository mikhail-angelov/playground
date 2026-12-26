HOST := $(shell grep '^HOST=' .env 2>/dev/null | cut -d '=' -f 2)

# Build both client and server
build:
	@echo "Building nextjs..."
	npm run build

migrate:
	ssh root@$(HOST) "cd /opt/playground && docker compose run --rm --no-deps -e DB_STORAGE=/app/database.db js2go node scripts/migrate.mjs"

install:
	@echo "Installing server..."
	-ssh root@$(HOST) "mkdir -p /opt/playground"
	scp ./.env.prod root@$(HOST):/opt/playground/.env
	scp ./docker-compose-prod.yml root@$(HOST):/opt/playground/docker-compose.yml

deploy:
	@echo "Deploying server..."
	ssh root@$(HOST) "docker pull ghcr.io/mikhail-angelov/playground:latest"
	$(MAKE) migrate
	ssh root@$(HOST) "cd /opt/playground && docker compose up -d"
