.DEFAULT_GOAL := help
CONTAINER_ENGINE ?= podman
IMAGE ?= sveltekit-app-starter:local

.PHONY: help init install dev check lint format test migrate build container clean
help:
	@printf '%s\n' 'make init       Install dependencies and create .env if missing' \
		'make install    Install locked dependencies' 'make dev        Start Vite on localhost:5173' \
		'make check      Check Svelte and TypeScript' 'make lint       Check formatting' \
		'make format     Format source files' 'make test       Run unit tests' \
		'make migrate    Apply numbered SQL migrations' 'make build      Build the Node application' \
		'make container  Build the OCI image' 'make clean      Remove generated build and check files'

init: install
	@test -e .env || cp .env.example .env

install:
	npm ci

dev:
	npm run dev

check:
	npm run check

lint:
	npm run lint

format:
	npm run format

test:
	npm test

migrate:
	npm run migrate

build:
	npm run build

container:
	$(CONTAINER_ENGINE) build -f Containerfile -t $(IMAGE) .

clean:
	rm -rf build .svelte-kit
