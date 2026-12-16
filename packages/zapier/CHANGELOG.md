# Changelog

## [2.0.1] - 2026-12-16

### Commits
- test(zapier): run tests with vitest
- refactor(zapier): convert to TypeScript
- build(zapier): lint with ESLint and typescript-eslint
- style: format with the shared Prettier config
- fix(zapier): correct mismatched output field labels
- build(zapier): map nimver prereleases to Zapier labeled versions in the app

## [2.0.1-rc.1] - 2026-12-15

### Commits
- test(zapier): run tests with vitest
- refactor(zapier): convert to TypeScript
- build(zapier): lint with ESLint and typescript-eslint
- style: format with the shared Prettier config
- fix(zapier): correct mismatched output field labels

## [2.0.0] - 2026-04-01

### Breaking Changes

- Document creation fields restructured — existing Zaps using "Create Document from Template" may need reconfiguration

### New Features

- **Create Document from PDF** — new action to create a document by uploading a PDF
- **Create Tag** — new action to create tags for organizing documents
- **New Tag Trigger** — fires when a new tag is created
- **New Team Trigger** — fires when a new team is created

### Improvements

- Extended document creation with signing stage and first signatory options
- Improved help text and field labels across all modules
- Dynamic field loading for document creation
- Shared utilities refactored into `shared/` (input_fields, output_fields, samples, request, template_fields)

### Internal

- Upgraded `zapier-platform-core` from 16.5.1 to 18.3.0
- API version bumped to `2025-07-31`
- Comprehensive test suite: 128 tests across 26 suites

## [1.1.1]

- Initial published version
