.PHONY: build test lint typecheck format clean

build:
	npm run build

test:
	npm test

test-watch:
	npm run test:watch

test-coverage:
	npm run test:coverage

lint:
	npm run lint

lint-fix:
	npm run lint:fix

typecheck:
	npm run typecheck

format:
	npm run format

format-check:
	npm run format:check

clean:
	rm -rf dist coverage node_modules/.cache

all: lint typecheck test build
