# fynk for Zapier

The [fynk Zapier integration](https://zapier.com/apps/fynk/integrations). [fynk](https://fynk.com) is an intelligent document management tool to create, organize and digitally sign legal documents.

## Operations

**Triggers**

- New Document
- New Template
- New Signed Document
- New Signatory

**Actions**

- Create Document From Template
- Create Document From PDF
- Create Tag
- Update Dynamic Field
- Move Document to Review Stage
- Move Document to Signing Stage
- Add Signatory to Document
- Update Party of Document

**Searches**

- Find Dynamic Fields
- Find Dynamic Field
- Find Document Download URL
- Find Document Metadata Values
- Find Document Metadata Value
- Find Document Parties
- Find Signatories

## Authentication

Connect with a fynk API access token: in [app.fynk.com](https://app.fynk.com), go to **Account Settings → API Integrations → fynk API**.

## Development

From the repository root:

```sh
pnpm install
pnpm --filter ./packages/zapier test
```

Releases are deployed to Zapier from CI when a `zapier-v*` tag is pushed.
