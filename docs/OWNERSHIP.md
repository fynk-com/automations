# Ownership and access

Who controls each account and secret this repository depends on, and how to hand them over. It names roles, not people: keep the people behind each role in fynk's internal records, and route account emails to a shared company mailbox rather than a personal address.

**Rule of thumb:** every account below should have at least two people who can administer it, and no publishing right should depend on one person's personal account.

## Where things live

| What | Where | Controls |
|---|---|---|
| Source and releases | GitHub `fynk-com/automations` | Code, tags, CI, the release workflows |
| n8n package | npm `@fynk/n8n-nodes-fynk`, in the npm org `fynk` | Who can publish the n8n node |
| Legacy n8n package | npm `n8n-nodes-fynk` | The deprecated package; only ever deprecated, never unpublished |
| n8n listing | n8n Creator Portal, n8n.io/integrations/fynk | Verification, n8n Cloud availability, the official listing |
| Zapier integration | Zapier developer platform, app 227115 | Pushing, promoting and migrating versions |
| Old repositories | GitLab `fynk/fynk/fynk-zapier`, GitHub `fynk-com/n8n-nodes-fynk` | History before the monorepo; archived, never deleted |

## GitHub

- **Owners:** the `fynk-com` organization admins.
- **Secrets** (repository settings → Secrets and variables → Actions):
  - `ZAPIER_DEPLOY_KEY`: used by `deploy-zapier.yml`. Created in the Zapier developer platform by a member of the integration team.
  - There is no npm token: `publish-n8n.yml` publishes through npm trusted publishing (OIDC).
- **Tags** `n8n-v*` and `zapier-v*` trigger releases. Anyone who can push tags to `main` can release; restrict that with tag protection rules if needed.

## npm

- **`@fynk/n8n-nodes-fynk`** belongs to the npm org `fynk`. Org owners decide who can publish.
- **Trusted publisher:** owner `fynk-com`, repository `automations`, workflow `publish-n8n.yml`. With "Require 2FA and disallow tokens" set on the package, CI is the only way to publish. Renaming that workflow file breaks publishing until the trusted publisher is updated.
- **`n8n-nodes-fynk` (legacy):** published from a personal npm account. A company-controlled account must be added as an owner (`npm owner add`) so it can be deprecated and doesn't depend on one person. Check the current owners with `npm owner ls n8n-nodes-fynk`.

## n8n

- **Creator Portal** (https://creators.n8n.io/nodes): the account must use a fynk.com email address and be marked as the official representative. Verification and n8n Cloud availability are managed there.
- **Contact:** nodes@n8n.io for listing changes, such as moving n8n.io/integrations/fynk to the new package.
- n8n verifies versions published with npm provenance, i.e. from `publish-n8n.yml`. The first `@fynk/n8n-nodes-fynk` version (0.1.5) was published by hand and has no provenance.

## Zapier

- **App 227115** (`packages/zapier/.zapierapprc`). Its team in the Zapier developer platform should have more than one admin (`zapier-platform team:get`).
- **Deploy key:** belongs to a team member's Zapier account. When that person leaves, create a new key and replace the `ZAPIER_DEPLOY_KEY` secret.
- CI only **pushes** versions. **Promoting** a version to users and **migrating** existing users stay manual, done by the integration team in the developer platform or with `zapier-platform promote` / `migrate`.

## Handover checklist

When someone who holds one of these roles leaves:

- [ ] GitHub: remove their `fynk-com` admin rights; check who else is an admin.
- [ ] npm: remove them from the `fynk` org and from the legacy package's owners; check that a company account remains.
- [ ] n8n Creator Portal: move the account or its email to the shared mailbox.
- [ ] Zapier: remove them from the app's team; if the deploy key was theirs, create a new one and replace `ZAPIER_DEPLOY_KEY`.

## Setup steps still open

The one-time steps after the monorepo migration:

1. Merge `monorepo-setup` into `main` as a fast-forward (or a merge commit, never squash or rebase), push `main`, then push the baseline tags: `git push origin n8n-v0.1.5 zapier-v2.0.0`.
2. Publish `@fynk/n8n-nodes-fynk@0.1.5` by hand from `main`: `pnpm --filter ./packages/n8n run build`, then `pnpm publish --access public` in `packages/n8n`.
3. Add the npm trusted publisher (see npm above) and set "Require 2FA and disallow tokens". Then release 0.1.6 from CI within two days: `pnpm exec nimver bump n8n` and `git push --follow-tags`.
4. Ask the legacy package's owner to add a company npm account as an owner of `n8n-nodes-fynk`.
5. n8n: submit `@fynk/n8n-nodes-fynk` (0.1.6, the first version with provenance) in the Creator Portal. Email nodes@n8n.io to move the listing to the new package, vet the final `n8n-nodes-fynk` release and retire the old submission.
6. Release the final `n8n-nodes-fynk` version from its own repository (branch `deprecate-in-favour-of-scoped`), then `npm deprecate n8n-nodes-fynk "Moved to @fynk/n8n-nodes-fynk, see https://github.com/fynk-com/automations/blob/main/docs/n8n-migration.md"`. Never unpublish it.
7. Zapier: add the `ZAPIER_DEPLOY_KEY` secret, check the team has more than one admin, and tell the integration's maintainers that GitLab is read-only now.
8. Archive (never delete) GitLab `fynk-zapier` and GitHub `fynk-com/n8n-nodes-fynk`, each with a README pointing here.
