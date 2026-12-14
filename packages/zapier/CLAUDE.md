# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Zapier integration for [fynk](https://app.fynk.com), an intelligent document management tool for creating, organizing, and digitally signing legal documents. Built on `zapier-platform-core` 18.3.0.

## Commands

Run these in `packages/zapier` (this package is part of the monorepo's pnpm workspace; see the root `CLAUDE.md`).

- **Run all tests:** `pnpm test` (runs `jest --testTimeout 10000`)
- **Run a single test:** `pnpm exec jest test/creates/create_document_from_template.test.js`
- **Build:** `pnpm exec zapier-platform build --skip-dep-install`. Always pass `--skip-dep-install`: without it the CLI reinstalls dependencies in a temp dir outside the workspace, ignoring the lockfile. Delete `build/` afterwards.
- **Validate:** `pnpm exec zapier-platform validate` (checks app structure)
- **Deploy:** never run `zapier-platform push`, `promote` or `migrate` locally. Pushing happens in CI from a `zapier-v*` tag; see the release flow in the root `CLAUDE.md`.

## Architecture

This is a standard Zapier CLI app (Node.js, plain JS — no TypeScript, no bundler).

### Entry Point

`index.js` — registers all triggers, creates, searches, and authentication. Sets global request headers including `Authorization: Bearer` and `Fynk-Api-Version: 2025-07-31`.

### Module Structure

Each module exports an object with `key`, `noun`, `display`, and `operation` (containing `perform`, `inputFields`, `sample`, `outputFields`).

- **`triggers/`** — Polling triggers (GET requests). Each `perform` maps API results adding `id` from `uuid`. Use `bundle.meta.page` for pagination.
- **`creates/`** — Action steps (POST/PATCH). Create documents, update fields, manage signatories/parties, move document stages.
- **`searches/`** — Lookup steps (GET requests). Find documents, fields, metadata, parties, signatories.
- **`authentication.js`** — Custom auth using API token, validated against `/v1/api/me`.

### API

API docs: https://app.fynk.com/v1/docs#/

All API calls go to `https://app.fynk.com/v1/api/...`. Auth headers are injected globally via `requestTemplate` in `index.js`. Every API response wraps data in `{ data: ... }` — handlers extract `response.json['data']`.

### Tests

Tests mirror the source structure under `test/` (e.g., `test/creates/`, `test/searches/`, `test/triggers/`). Tests use `nock` to mock HTTP requests and `zapier-platform-core`'s `createAppTester` to simulate Zapier's runtime. Pattern:

```js
const appTester = zapier.createAppTester(App);
nock('https://app.fynk.com').get('/v1/api/...').reply(200, { data: ... });
const result = await appTester(App.triggers['key'].operation.perform, bundle);
```

### Dynamic Field References

Some `inputFields` use `dynamic` to reference triggers for dropdown population (e.g., `'new_template.uuid.name'` links to the `new_template` trigger to populate template choices).
