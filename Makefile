# Makefile for Docker Full Stack Application

.PHONY: help build up down logs ps clean test health

help:
	@echo "Developer Collaboration Platform - Docker Commands"
	@echo ""
	@echo "Available commands:"
	@echo "  make build           Build all Docker images"
	@echo "  make up              Start all services"
	@echo "  make down            Stop all services"
	@echo "  make restart         Restart all services"
	@echo "  make ps              Show running containers"
	@echo "  make logs            Show logs from all services"
	@echo "  make logs-backend    Show backend logs"
	@echo "  make logs-frontend   Show frontend logs"
	@echo "  make logs-mongo      Show MongoDB logs"
	@echo "  make clean           Remove all containers and volumes"
	@echo "  make health          Check health of all services"
	@echo "  make shell-backend   Open shell in backend container"
	@echo "  make shell-mongo     Open MongoDB shell"
	@echo ""

build:
	docker-compose build

up:
	docker-compose up -d --build
	@echo "Starting services..."
	@sleep 5
	@make health

down:
	docker-compose down

restart:
	docker-compose restart

ps:
	docker-compose ps

logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

logs-mongo:
	docker-compose logs -f mongo

logs-worker:
	docker-compose logs -f worker

clean:
	docker-compose down -v
	docker system prune -f

health:
	@echo "Checking service health..."
	@docker-compose ps
	@echo ""
	@echo "Testing API health endpoint..."
	@curl -s http://localhost:3001/health | jq . || echo "API not ready"
	@echo ""
	@echo "Testing Frontend..."
	@curl -s http://localhost:3000 | head -1 || echo "Frontend not ready"

shell-backend:
	docker-compose exec backend sh

shell-mongo:
	docker-compose exec mongo mongosh -u admin -p admin --authenticationDatabase admin

test-api:
	@echo "Running API tests..."
	@docker-compose exec backend npm test

env-setup:
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo ".env file created. Please update it with your values."; \
	else \
		echo ".env file already exists."; \
	fi

validate:
	@echo "Validating docker-compose.yml..."
	@docker-compose config > /dev/null && echo "✓ docker-compose.yml is valid" || echo "✗ docker-compose.yml has errors"

stats:
	docker stats

version:
	@echo "Docker version:"
	@docker --version
	@echo ""
	@echo "Docker Compose version:"
	@docker-compose --version
