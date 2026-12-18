# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Zapier integration for [fynk](https://app.fynk.com), an intelligent document management tool for creating, organizing, and digitally signing legal documents. Built on `zapier-platform-core` 19.4.0.

## Commands

Run these in `packages/zapier` (this package is part of the monorepo's pnpm workspace; see the root `CLAUDE.md`).

- **Run all tests:** `pnpm test` (runs `vitest --run` on the TypeScript sources; no build needed)
- **Run a single test:** `pnpm exec vitest --run test/creates/create_document_from_template.test.ts`
- **Type-check:** `pnpm typecheck` (source and tests, strict)
- **Compile:** `pnpm build` (`tsc` → `dist/`)
- **Build the Zapier zip:** `pnpm exec zapier-platform build --skip-dep-install`. It compiles first via the `_zapier-build` script. Always pass `--skip-dep-install`: without it the CLI reinstalls dependencies in a temp dir outside the workspace, ignoring the lockfile. Delete `build/` afterwards.
- **Validate:** `pnpm exec zapier-platform validate` (checks app structure)
- **Deploy:** never run `zapier-platform push`, `promote` or `migrate` locally. Pushing happens in CI from a `zapier-v*` tag; see the release flow in the root `CLAUDE.md`.

## Architecture

A Zapier CLI app in **TypeScript, ES modules** (`"type": "module"`), following the layout of `zapier-platform init --language typescript`: sources in `src/`, compiled by `tsc` to `dist/`, entry point `exports: ./dist/index.js`. Zapier's ESM wrapper imports the app by package name (`@fynk/zapier`). Relative imports need the `.js` extension (NodeNext resolution).

**Any change must keep the built `definition.json` identical unless it's meant to change what users see** (triggers, actions, searches, fields). It's what Zapier reads; compare it before and after a refactor.

### Entry Point

`src/index.ts` registers all triggers, creates, searches, and authentication via `defineApp`. It sets global request headers including `Authorization: Bearer` and `Fynk-Api-Version: 2025-07-31` (a minimum version: fynk ignores it if the account's default is newer).

The app's `version` comes from `package.json` through `zapierVersion` (`src/shared/version.ts`): a nimver prerelease such as `2.1.0-rc.3` becomes the labeled version `2.1.0-rc`, because Zapier labels allow no dots.

### Module Structure

Each module default-exports an object with `key`, `noun`, `display`, and `operation` (containing `perform`, `inputFields`, `sample`, `outputFields`), checked with `satisfies Trigger` / `Create` / `Search` from `zapier-platform-core`.

- **`src/triggers/`**: polling triggers (GET requests). Each `perform` maps API results adding `id` from `uuid`. Use `bundle.meta.page` for pagination.
- **`src/creates/`**: action steps (POST/PUT). Create documents, update fields, manage signatories/parties, move document stages.
- **`src/searches/`**: lookup steps (GET requests). Find documents, fields, metadata, parties, signatories.
- **`src/shared/`**: request helpers and API types (`request.ts`), reusable input/output fields, samples, and the template-driven dynamic fields (`template_fields.ts`).
- **`src/authentication.ts`**: custom auth using an API token, validated against `/v1/api/me`.

Type an operation's input with `Bundle<SomeInput>` where `SomeInput` is a `type` (not an `interface`) with optional fields; required fields are asserted where used.

### API

API docs: https://app.fynk.com/v1/docs#/

All API calls go to `https://app.fynk.com/v1/api/...`. Auth headers are injected globally via `requestTemplate` in `src/index.ts`. Every API response wraps data in `{ data: ... }`; use `extractData` / `mapListResponse` from `src/shared/request.ts` (they read `response.data`, not the deprecated `response.json`). Requests that must not carry the auth headers (e.g. the S3 upload) use `merge: false` typed as `UnmergedRequestOptions`.

### Tests

Tests mirror the source structure under `test/` (e.g., `test/creates/`, `test/searches/`, `test/triggers/`). They use `nock` to mock HTTP requests and `zapier-platform-core`'s `createAppTester` to simulate Zapier's runtime. Pattern:

```ts
import { describe, expect, it } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

nock(API_BASE).get('/v1/api/...').reply(200, { data: ... });
const result = await appTester(getPerform('triggers', 'key'), bundle);
```

### Dynamic Field References

Some `inputFields` use `dynamic` to reference triggers for dropdown population (e.g., `'new_template.uuid.name'` links to the `new_template` trigger to populate template choices).
