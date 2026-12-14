const { API_BASE, buildRequestOptions } = require('./request');

const DYNAMIC_FIELD_HELP = {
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

async function fetchTemplateDetails(z, templateUuid) {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/templates/${templateUuid}`,
  });
  const response = await z.request(options);
  return response.json['data'];
}

function buildPartyInputFields(parties) {
  const fields = [];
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

function buildDynamicFieldInputFields(dynamicFields) {
  const fields = [];
  for (const df of dynamicFields) {
    const field = {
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

function collectPartyUpdates(inputData) {
  const parties = {};
  for (const [key, value] of Object.entries(inputData)) {
    if (!key.startsWith('party__')) continue;
    if (value === undefined || value === null || value === '') continue;
    const parts = key.split('__');
    // parts: ['party', partyUuid, fieldName]
    if (parts.length !== 3) continue;
    const partyUuid = parts[1];
    const fieldName = parts[2];
    if (!parties[partyUuid]) {
      parties[partyUuid] = {};
    }
    parties[partyUuid][fieldName] = value;
  }
  return parties;
}

function collectSignatoryCreates(inputData) {
  const signatories = {};
  for (const [key, value] of Object.entries(inputData)) {
    if (!key.startsWith('party__')) continue;
    if (value === undefined || value === null || value === '') continue;
    const parts = key.split('__');
    // parts: ['party', partyUuid, 'signatory_1', fieldName]
    if (parts.length !== 4) continue;
    if (!parts[2].startsWith('signatory_')) continue;
    const partyUuid = parts[1];
    const fieldName = parts[3];
    if (!signatories[partyUuid]) {
      signatories[partyUuid] = {};
    }
    signatories[partyUuid][fieldName] = value;
  }

  // Only keep entries that have an email (required by the API)
  for (const [partyUuid, fields] of Object.entries(signatories)) {
    if (!fields.email) {
      delete signatories[partyUuid];
    }
  }

  return signatories;
}

function collectDynamicFieldUpdates(inputData) {
  const fields = {};
  for (const [key, value] of Object.entries(inputData)) {
    if (!key.startsWith('dynfield__')) continue;
    if (value === undefined || value === null || value === '') continue;
    const fieldUuid = key.replace('dynfield__', '');
    fields[fieldUuid] = value;
  }
  return fields;
}

module.exports = {
  fetchTemplateDetails,
  buildPartyInputFields,
  buildDynamicFieldInputFields,
  collectPartyUpdates,
  collectSignatoryCreates,
  collectDynamicFieldUpdates,
};
