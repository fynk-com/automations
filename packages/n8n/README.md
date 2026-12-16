# @fynk/n8n-nodes-fynk

This is an n8n community node for [fynk](https://fynk.com) — an AI contract management platform for creating, sending, and legally signing documents. It helps legal, finance, sales, and operations teams automate document workflows and capture legally binding e-signatures (SES, AES, QES) with a full audit trail.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation) |
[Migrating from n8n-nodes-fynk](#migrating-from-n8n-nodes-fynk) |
[Operations](#operations) |
[Credentials](#credentials) |
[Compatibility](#compatibility) |
[Usage](#usage) |
[Resources](#resources) |
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation and install the package `@fynk/n8n-nodes-fynk`.

## Migrating from n8n-nodes-fynk

This node used to be published as `n8n-nodes-fynk`. That package is deprecated; new versions are only published as `@fynk/n8n-nodes-fynk`.

The two packages can't be installed at the same time, and workflows have to be pointed at the new node. Your saved fynk credentials keep working. Follow the [migration guide](https://github.com/fynk-com/automations/blob/main/docs/n8n-migration.md).

## Operations

### Document

- **Create From Template** — Create a new document from a fynk template. Supports setting dynamic field values, parties, signatories, and moving the document directly to signing.

## Credentials

You need a fynk API access token to use this node.

1. Log in to your fynk account at [app.fynk.com](https://app.fynk.com)
2. Navigate to **Account Settings → API Integrations → fynk API**
3. Generate an API token — make sure it has the required capabilities (e.g. **Document Manager** for document creation)
4. In n8n, create a new **Fynk API** credential and paste the token

## Compatibility

Tested against n8n 2.18. Minimum required version is not yet established — please open an issue if you encounter compatibility problems.

## Usage

- Automatically generate and send **sales contracts**, **proposals**, and **offers** when a deal reaches a certain stage in your CRM
- Create **NDAs**, **data privacy agreements (DPA)**, and **service agreements** from templates without manual effort
- Trigger document signing workflows for **purchase agreements** and **sales purchase agreements** directly from your ERP or CRM
- Capture legally binding signatures — **Simple (SES)**, **Advanced (AES)**, or **Qualified (QES)** — with a tamper-proof audit trail
- Automate document generation for high-volume, repetitive contracts like onboarding agreements or subscription renewals

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [fynk API reference](https://app.fynk.com/v1/docs#/)

## Version history

See [CHANGELOG.md](https://github.com/fynk-com/automations/blob/main/packages/n8n/CHANGELOG.md).
