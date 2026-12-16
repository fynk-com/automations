# Changelog

## [0.1.8] - 2026-12-16

### Commits
- fix(n8n): title-case the credential name for n8n's package scan

## [0.1.7] - 2026-12-16

### Commits
- fix(n8n): use the fynk logomark with light and dark variants
- chore(n8n): set the package author to fynk

## [0.1.6] - 2026-12-15

### n8n
- First release as `@fynk/n8n-nodes-fynk`, replacing `n8n-nodes-fynk`. The node type is now `@fynk/n8n-nodes-fynk.fynk`, so workflows using the old package must be migrated; saved credentials keep working. Uninstall `n8n-nodes-fynk` before installing this package. See the [migration guide](https://github.com/fynk-com/automations/blob/main/docs/n8n-migration.md).

### Commits
- refactor(n8n): wrap rethrown NodeOperationError for require-node-api-error
- build(n8n): upgrade @n8n/node-cli to 1.5 and drop release-it
- feat(n8n): publish as @fynk/n8n-nodes-fynk
- fix(n8n): send Fynk-Api-Version 2025-07-31
- build(n8n): drop the prepublishOnly release guard

## [0.1.5] - 2026-05-04

- Wrap API errors in NodeApiError instead of re-throwing raw errors ([84400af](https://github.com/fynk-com/n8n-nodes-fynk/commit/84400afee59eb5eca29c77041cf53868b0319094))

## [0.1.4] - 2026-05-02

- Improve operation description to guide AI agents ([7737703](https://github.com/fynk-com/n8n-nodes-fynk/commit/7737703df2402e6763e377410d7a1b9ccc8cc83d))

## [0.1.3] - 2026-05-02

- Fix README table of contents formatting ([0abc02f](https://github.com/fynk-com/n8n-nodes-fynk/commit/0abc02f86d694001687d9c00d50fb3b56a096bb5))

## [0.1.2] - 2026-05-02

- Add publishConfig to set npm access as public ([03e513a](https://github.com/fynk-com/n8n-nodes-fynk/commit/03e513a2fd9dee2c86b00bb42a88fc069e072b6b))

## [0.1.1] - 2026-05-02

- Initial implementation of fynk n8n community node ([ea8995f](https://github.com/fynk-com/n8n-nodes-fynk/commit/ea8995f5eae8030d33c1b923474f64b41a51ac7b))
- Update workflows and README from n8n-node-cli template ([eddd174](https://github.com/fynk-com/n8n-nodes-fynk/commit/eddd174e484af8403560b81dd5b81b24fe69f883))
- Initial commit ([64eb4a8](https://github.com/fynk-com/n8n-nodes-fynk/commit/64eb4a8299147d689767203d1058e57a43996cc3))
