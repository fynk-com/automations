import type { HttpResponse, PlainInputField, ZObject } from 'zapier-platform-core';

import { API_BASE, buildRequestOptions } from './request.js';
import type { ApiResponse } from './request.js';

interface TemplateParty {
  uuid: string;
  reference?: string | null;
  [key: string]: unknown;
}

interface TemplateDynamicField {
  uuid: string;
  name: string;
  type: string;
  is_mandatory?: boolean;
  select_values?: string[] | null;
  settings?: { currencies?: string[] } | null;
  [key: string]: unknown;
}

interface TemplateDetails {
  uuid: string;
  parties?: TemplateParty[];
  dynamic_fields?: TemplateDynamicField[];
  [key: string]: unknown;
}

type InputData = Record<string, unknown>;
type FieldValues = Record<string, unknown>;

const DYNAMIC_FIELD_HELP: Record<string, string> = {
  textarea: 'Enter text (multi-line supported).',
  text: 'Enter a text value.',
  date: 'Format: YYYY-MM-DD (e.g. 2025-01-31).',
  duration:
    'ISO 8601 duration (e.g. P1Y for 1 year, P6M for 6 months, P1Y2M3D for 1 year, 2 months, 3 days).',
  currency: 'Enter the numeric amount.',
  email: 'Enter an email address.',
  phone: 'Enter a phone number.',
  number: 'Enter a number.',
  select: 'Choose a value from the list.',
};

async function fetchTemplateDetails(z: ZObject, templateUuid: string): Promise<TemplateDetails> {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/templates/${templateUuid}`,
  });
  const response: HttpResponse<ApiResponse<TemplateDetails>> = await z.request(options);
  return response.data['data'];
}

function buildPartyInputFields(parties: TemplateParty[]): PlainInputField[] {
  const fields: PlainInputField[] = [];
  for (const party of parties) {
    const prefix = `party__${party.uuid}`;
    const label = party.reference || party.uuid;

    fields.push({
      key: `${prefix}__entity_type`,
      label: `${label}: Entity Type`,
      type: 'string',
      helpText: `The type of entity for party "${label}".`,
      choices: ['business', 'person'],
      required: false,
      list: false,
      altersDynamicFields: false,
    });
    fields.push({
      key: `${prefix}__entity_name`,
      label: `${label}: Entity Name`,
      type: 'string',
      helpText: `The name of party "${label}" (business or person).`,
      required: false,
      list: false,
      altersDynamicFields: false,
    });
    fields.push({
      key: `${prefix}__address`,
      label: `${label}: Address`,
      type: 'text',
      helpText: `The address of party "${label}".`,
      required: false,
      list: false,
      altersDynamicFields: false,
    });
    fields.push({
      key: `${prefix}__scope`,
      label: `${label}: Scope`,
      type: 'string',
      helpText: `When set to internal_and_external, external collaborators of party "${label}" may edit party information.`,
      choices: ['internal', 'internal_and_external'],
      required: false,
      list: false,
      altersDynamicFields: false,
    });

    // Optional signatory fields (1 slot per party)
    const sigPrefix = `${prefix}__signatory_1`;
    fields.push({
      key: `${sigPrefix}__email`,
      label: `${label}: Signatory Email`,
      type: 'string',
      helpText: `Email of a signatory for party "${label}". Leave blank to skip. Use the "Add Signatory to Document" step to add more signatories.`,
      required: false,
      list: false,
      altersDynamicFields: false,
    });
    fields.push({
      key: `${sigPrefix}__first_name`,
      label: `${label}: Signatory First Name`,
      type: 'string',
      helpText: `First name of the signatory for party "${label}".`,
      required: false,
      list: false,
      altersDynamicFields: false,
    });
    fields.push({
      key: `${sigPrefix}__last_name`,
      label: `${label}: Signatory Last Name`,
      type: 'string',
      helpText: `Last name of the signatory for party "${label}".`,
      required: false,
      list: false,
      altersDynamicFields: false,
    });
    fields.push({
      key: `${sigPrefix}__mobile_phone`,
      label: `${label}: Signatory Mobile Phone`,
      type: 'string',
      helpText: `Mobile phone number of the signatory for party "${label}".`,
      required: false,
      list: false,
      altersDynamicFields: false,
    });
    fields.push({
      key: `${sigPrefix}__title`,
      label: `${label}: Signatory Title`,
      type: 'string',
      helpText: `Title or position of the signatory for party "${label}".`,
      required: false,
      list: false,
      altersDynamicFields: false,
    });
  }
  return fields;
}

function buildDynamicFieldInputFields(dynamicFields: TemplateDynamicField[]): PlainInputField[] {
  const fields: PlainInputField[] = [];
  for (const df of dynamicFields) {
    const field: PlainInputField = {
      key: `dynfield__${df.uuid}`,
      label: df.name,
      type: 'string',
      helpText: DYNAMIC_FIELD_HELP[df.type] || `Enter a value (type: ${df.type}).`,
      required: !!df.is_mandatory,
      list: false,
      altersDynamicFields: false,
    };

    if (df.type === 'number') {
      field.type = 'number';
    }

    if (df.type === 'select' && Array.isArray(df.select_values)) {
      field.choices = df.select_values;
    }

    if (
      df.type === 'currency' &&
      df.settings &&
      Array.isArray(df.settings.currencies) &&
      df.settings.currencies.length > 0
    ) {
      field.helpText = `Enter the numeric amount. Currency: ${df.settings.currencies.join(', ')}.`;
    }

    fields.push(field);
  }
  return fields;
}

function collectPartyUpdates(inputData: InputData): Record<string, FieldValues> {
  const parties: Record<string, FieldValues> = {};
  for (const [key, value] of Object.entries(inputData)) {
    if (!key.startsWith('party__')) continue;
    if (value === undefined || value === null || value === '') continue;
    const parts = key.split('__');
    // parts: ['party', partyUuid, fieldName]
    if (parts.length !== 3) continue;
    const [, partyUuid, fieldName] = parts as [string, string, string];
    const party = (parties[partyUuid] ??= {});
    party[fieldName] = value;
  }
  return parties;
}

function collectSignatoryCreates(inputData: InputData): Record<string, FieldValues> {
  const signatories: Record<string, FieldValues> = {};
  for (const [key, value] of Object.entries(inputData)) {
    if (!key.startsWith('party__')) continue;
    if (value === undefined || value === null || value === '') continue;
    const parts = key.split('__');
    // parts: ['party', partyUuid, 'signatory_1', fieldName]
    if (parts.length !== 4) continue;
    const [, partyUuid, slot, fieldName] = parts as [string, string, string, string];
    if (!slot.startsWith('signatory_')) continue;
    const signatory = (signatories[partyUuid] ??= {});
    signatory[fieldName] = value;
  }

  // Only keep entries that have an email (required by the API)
  for (const [partyUuid, fields] of Object.entries(signatories)) {
    if (!fields.email) {
      delete signatories[partyUuid];
    }
  }

  return signatories;
}

function collectDynamicFieldUpdates(inputData: InputData): FieldValues {
  const fields: FieldValues = {};
  for (const [key, value] of Object.entries(inputData)) {
    if (!key.startsWith('dynfield__')) continue;
    if (value === undefined || value === null || value === '') continue;
    const fieldUuid = key.replace('dynfield__', '');
    fields[fieldUuid] = value;
  }
  return fields;
}

export { fetchTemplateDetails, buildPartyInputFields, buildDynamicFieldInputFields, collectPartyUpdates, collectSignatoryCreates, collectDynamicFieldUpdates };

export type { TemplateParty, TemplateDynamicField, TemplateDetails };
