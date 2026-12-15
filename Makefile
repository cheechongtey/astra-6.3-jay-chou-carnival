# Carnival Simulator — common tasks. Run `make` or `make help` to list targets.
# Uses pnpm (pnpm-lock.yaml is the lockfile of record).

PNPM ?= pnpm
NODE ?= node
REVIEW_ORIGIN ?= http://127.0.0.1:5254/

.DEFAULT_GOAL := help
.PHONY: help install dev build preview lint typecheck test check review clean distclean

help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z_-]+:.*##/ {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install dependencies from the lockfile
	$(PNPM) install --frozen-lockfile

dev: ## Start the Vite dev server
	$(PNPM) dev

build: ## Type-check and produce a production build in dist/
	$(PNPM) build

preview: build ## Serve the production build locally
	$(PNPM) preview

lint: ## Run ESLint over the project
	$(PNPM) lint

typecheck: ## Run TypeScript project checks without emitting
	$(PNPM) exec tsc -b --noEmit

test: ## Run the crowd layout assertions (scripts/crowd-test.mjs)
	$(NODE) scripts/crowd-test.mjs

check: lint typecheck test ## Run lint, typecheck and tests

review: ## Run the Playwright crowd review (needs NODE_PATH to Playwright and a running preview)
	$(NODE) scripts/crowd-review.cjs $(REVIEW_ORIGIN)

clean: ## Remove build output
	rm -rf dist

distclean: clean ## Remove build output and installed dependencies
	rm -rf node_modules
