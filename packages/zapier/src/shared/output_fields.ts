import type { PlainOutputField } from 'zapier-platform-core';

const metadataValueOutputFields: PlainOutputField[] = [
  { key: 'id', label: 'Metadata Value ID' },
  { key: 'uuid', label: 'Metadata Value UUID' },
  { key: 'metadata__uuid', label: 'Metadata UUID' },
  { key: 'metadata__type', label: 'Metadata Type' },
  { key: 'metadata__value_type', label: 'Metadata Value Type' },
  { key: 'metadata__name', label: 'Metadata Name' },
  { key: 'metadata__display_name', label: 'Metadata Display Name' },
  { key: 'metadata__settings', label: 'Metadata Settings' },
  { key: 'metadata__select_values', label: 'Metadata Select Values' },
  {
    key: 'metadata__always_exists',
    type: 'boolean',
    label: 'Does Metadata Always Exist?',
  },
  { key: 'metadata__description', label: 'Metadata Description' },
  {
    key: 'reference_dynamic_field_uuid',
    label: 'Metadata Value Reference Dynamic Field UUID',
  },
  { key: 'value_source', label: 'Metadata Value Value Source' },
  { key: 'value', label: 'Metadata Value Value' },
  {
    key: 'value_currency_monthly',
    label: 'Metadata Value Currency (monthly)',
  },
  {
    key: 'value_currency_yearly',
    label: 'Metadata Value Currency (yearly)',
  },
  { key: 'computed_status', label: 'Metadata Value Computed Status' },
  { key: 'computed_value', label: 'Metadata Value Computed Value' },
  {
    key: 'is_attached',
    type: 'boolean',
    label: 'Is Metadata Value Attached?',
  },
  {
    key: 'computed_at',
    type: 'datetime',
    label: 'Metadata Value Computed At Date',
  },
];

const signatoryOutputFields: PlainOutputField[] = [
  { key: 'id', label: 'Signatory UUID' },
  { key: 'uuid', label: 'Signatory UUID' },
  { key: 'first_name', label: 'Signatory First Name' },
  { key: 'last_name', label: 'Signatory Last Name' },
  { key: 'email', label: 'Signatory Email' },
  { key: 'mobile_phone', label: 'Signatory Mobile Phone' },
  { key: 'title', label: 'Signatory Title' },
  { key: 'profile_photo_url', label: 'Signatory Profile Photo URL' },
  {
    key: 'signing_order',
    label: 'Signatory Signing Order',
    type: 'integer',
  },
  {
    key: 'has_account_user',
    type: 'boolean',
    label: 'Has Signatory Account User',
  },
  { key: 'party_uuid', label: 'Signatory Party UUID' },
];

const partyOutputFields: PlainOutputField[] = [
  { key: 'id', label: 'Party UUID' },
  { key: 'uuid', label: 'Party UUID' },
  { key: 'reference', label: 'Party Reference' },
  { key: 'entity_type', label: 'Party Entity Type' },
  { key: 'entity_name', label: 'Party Entity Name' },
  { key: 'address', label: 'Party Address' },
  { key: 'scope', label: 'Party Scope' },
  {
    key: 'is_internal_party',
    type: 'boolean',
    label: 'Is An Internal Party?',
  },
  {
    key: 'is_ready_for_signing',
    type: 'boolean',
    label: 'Is Party Ready For Signing?',
  },
  {
    key: 'ready_for_signing_at',
    type: 'datetime',
    label: 'Party Ready For Signing Date',
  },
  { key: 'created_at', type: 'datetime', label: 'Party Creation Date' },
  { key: 'updated_at', type: 'datetime', label: 'Party Updated Date' },
];

const dynamicFieldOutputFields: PlainOutputField[] = [
  { key: 'id', label: 'Dynamic Field UUID' },
  { key: 'uuid', label: 'Dynamic Field UUID' },
  { key: 'type', label: 'Dynamic Field Type' },
  { key: 'name', label: 'Dynamic Field Name' },
  { key: 'scope', label: 'Dynamic Field Scope' },
  { key: 'settings', label: 'Dynamic Field Settings' },
  { key: 'autofill_type', label: 'Dynamic Field Autofill Type' },
  { key: 'format', label: 'Dynamic Field Format' },
  { key: 'select_values', label: 'Dynamic Field Select Values' },
  {
    key: 'is_mandatory',
    type: 'boolean',
    label: 'Is Dynamic Field Mandatory?',
  },
  { key: 'question', label: 'Dynamic Field Question' },
  {
    key: 'question_external',
    label: 'Dynamic Field Question for External Users',
  },
  { key: 'value', label: 'Dynamic Field Value' },
  { key: 'order', type: 'integer', label: 'Dynamic Field Order' },
];

const stageTransitionCoreOutputFields: PlainOutputField[] = [
  { key: 'uuid', label: 'Document UUID' },
  { key: 'name', label: 'Document Name' },
  { key: 'document_type', label: 'Document Type' },
  { key: 'signature_type', label: 'Document Signature Type' },
  {
    key: 'sequential_signing',
    label: 'Use Sequential Signing?',
    type: 'boolean',
  },
  { key: 'origin', label: 'Document Origin' },
  { key: 'stage', label: 'Document Stage' },
  { key: 'locale', label: 'Document Locale' },
  {
    key: 'external_signatory_invitation_message',
    label: 'Document External Signatory Invitation Message',
  },
  { key: 'created_at', label: 'Document Creation Date', type: 'datetime' },
  { key: 'updated_at', label: 'Document Update Date', type: 'datetime' },
  { key: 'archived_at', label: 'Document Archived Date', type: 'datetime' },
];

const documentPartyOutputFields: PlainOutputField[] = [
  { key: 'parties[]uuid', label: 'Document Party UUID' },
  { key: 'parties[]reference', label: 'Document Party Name' },
  { key: 'parties[]entity_type', label: 'Document Party Entity Type' },
  { key: 'parties[]entity_name', label: 'Document Party Entity Name' },
  { key: 'parties[]address', label: 'Document Party Address' },
  { key: 'parties[]scope', label: 'Document Party Scope' },
  {
    key: 'parties[]is_ready_for_signing',
    label: 'Is Document Party Ready For Signing?',
    type: 'boolean',
  },
  {
    key: 'parties[]ready_for_signing_at',
    label: 'Document Party Ready For Signing Date',
    type: 'datetime',
  },
  {
    key: 'parties[]created_at',
    label: 'Document Party Creation Date',
    type: 'datetime',
  },
  {
    key: 'parties[]updated_at',
    label: 'Document Party Updated Date',
    type: 'datetime',
  },
];

const stageTransitionSignatoryOutputFields: PlainOutputField[] = [
  { key: 'signatories[]uuid', label: 'Document Signatory UUID' },
  {
    key: 'signatories[]first_name',
    label: 'Document Signatory First Name',
  },
  { key: 'signatories[]last_name', label: 'Document Signatory Last Name' },
  { key: 'signatories[]email', label: 'Document Signatory Email' },
  { key: 'signatories[]title', label: 'Document Signatory Title' },
  {
    key: 'signatories[]profile_photo_url',
    label: 'Document Signatory Profile Photo URL',
  },
  {
    key: 'signatories[]party_uuid',
    label: 'Document Signatory Party UUID',
  },
  {
    key: 'signatories[]signing_order',
    label: 'Document Signatory Signing Order',
    type: 'integer',
  },
  {
    key: 'signatories[]has_account_user',
    label: 'Has Document Signatory Account User',
    type: 'boolean',
  },
];

const stageTransitionMetadataOutputFields: PlainOutputField[] = [
  { key: 'metadata_values[]uuid', label: 'Metadata Value UUID' },
  {
    key: 'metadata_values[]metadata__uuid',
    label: 'Metadata Value Metadata UUID',
  },
  {
    key: 'metadata_values[]metadata__type',
    label: 'Metadata Value Metadata Type',
  },
  {
    key: 'metadata_values[]metadata__value_type',
    label: 'Metadata Value Metadata Value Type',
  },
  {
    key: 'metadata_values[]metadata__name',
    label: 'Metadata Value Metadata Name',
  },
  {
    key: 'metadata_values[]metadata__display_name',
    label: 'Metadata Value Metadata Display Name',
  },
  {
    key: 'metadata_values[]metadata__settings',
    label: 'Metadata Value Metadata Settings',
  },
  {
    key: 'metadata_values[]metadata__select_values',
    label: 'Metadata Value Metadata Select Values',
  },
  {
    key: 'metadata_values[]metadata__always_exists',
    label: 'Does Metadata Value Metadata Always Exist?',
    type: 'boolean',
  },
  {
    key: 'metadata_values[]metadata__description',
    label: 'Metadata Value Metadata Description',
  },
  {
    key: 'metadata_values[]reference_dynamic_field_uuid',
    label: 'Metadata Value Dynamic Field Reference UUID',
  },
  {
    key: 'metadata_values[]value_source',
    label: 'Metadata Value Value Source',
  },
  { key: 'metadata_values[]value', label: 'Metadata Value Value' },
  {
    key: 'metadata_values[]value_currency_monthly',
    label: 'Metadata Value Currency (monthly)',
  },
  {
    key: 'metadata_values[]value_currency_yearly',
    label: 'Metadata Value Currency (yearly)',
  },
  {
    key: 'metadata_values[]computed_status',
    label: 'Metadata Value Computed Status',
  },
  {
    key: 'metadata_values[]computed_value',
    label: 'Metadata Value Computed Value',
  },
  {
    key: 'metadata_values[]is_attached',
    label: 'Is Metadata Value Attached?',
    type: 'boolean',
  },
  {
    key: 'metadata_values[]computed_at',
    label: 'Metadata Value Computed Date',
    type: 'datetime',
  },
];


const createDocumentDynamicFieldOutputFields: PlainOutputField[] = [
  { key: 'dynamic_fields[]uuid', label: 'Dynamic Field UUID' },
  { key: 'dynamic_fields[]type', label: 'Dynamic Field Type' },
  { key: 'dynamic_fields[]name', label: 'Dynamic Field Name' },
  { key: 'dynamic_fields[]scope', label: 'Dynamic Field Scope' },
  { key: 'dynamic_fields[]settings', label: 'Dynamic Field Settings' },
  {
    key: 'dynamic_fields[]autofill_type',
    label: 'Dynamic Field Autofill Type',
  },
  { key: 'dynamic_fields[]format', label: 'Dynamic Field Format' },
  {
    key: 'dynamic_fields[]select_values',
    label: 'Dynamic Field Select Values',
  },
  {
    key: 'dynamic_fields[]is_mandatory',
    label: 'Is Dynamic Field Mandatory?',
    type: 'boolean',
  },
  { key: 'dynamic_fields[]question', label: 'Dynamic Field Question' },
  {
    key: 'dynamic_fields[]question_external',
    label: 'Dynamic Field Question For External',
  },
  { key: 'dynamic_fields[]value', label: 'Dynamic Field Value' },
  {
    key: 'dynamic_fields[]order',
    label: 'Dynamic Field Order',
    type: 'integer',
  },
];

const tagOutputFields: PlainOutputField[] = [
  { key: 'tags[]uuid', label: 'Tag UUID', type: 'string' },
  { key: 'tags[]name', label: 'Tag Name', type: 'string' },
  { key: 'tags[]color', label: 'Tag Color', type: 'string' },
];

export {
  metadataValueOutputFields,
  signatoryOutputFields,
  partyOutputFields,
  dynamicFieldOutputFields,
  stageTransitionCoreOutputFields,
  documentPartyOutputFields,
  documentPartyOutputFields as stageTransitionPartyOutputFields,
  documentPartyOutputFields as createDocumentPartyOutputFields,
  stageTransitionSignatoryOutputFields,
  stageTransitionMetadataOutputFields,
  createDocumentDynamicFieldOutputFields,
  tagOutputFields,
};
