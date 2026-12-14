import type { Bundle, Create, PlainInputField, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import type { ApiItem } from '../shared/request.js';
import { templateUuidField } from '../shared/input_fields.js';
import { fetchTemplateDetails, buildPartyInputFields, buildDynamicFieldInputFields, collectPartyUpdates, collectDynamicFieldUpdates, collectSignatoryCreates } from '../shared/template_fields.js';
import { stageTransitionCoreOutputFields, createDocumentPartyOutputFields, createDocumentDynamicFieldOutputFields, stageTransitionMetadataOutputFields, tagOutputFields } from '../shared/output_fields.js';

type CreateFromTemplateInput = {
  name?: string;
  template_uuid?: string;
  move_to_signing?: boolean | string;
  signature_type?: string;
  sequential_signing?: boolean | string;
  signing_message?: string;
  // Generated per template: party__<uuid>__<field>, party__<uuid>__signatory_1__<field>, dynfield__<uuid>
  [key: string]: unknown;
};

interface CreatedDocument extends ApiItem {
  parties?: Array<{ uuid: string; reference: string }>;
  dynamic_fields?: Array<{ uuid: string; name: string }>;
}

const getSigningFields = (z: ZObject, bundle: Bundle<CreateFromTemplateInput>): PlainInputField[] => {
  if (!bundle.inputData.move_to_signing) {
    return [];
  }
  return [
    {
      key: 'signature_type',
      label: 'Signature Type',
      type: 'string',
      helpText:
        "The signature type for the signing process. If omitted, the document's or account's default will be used.",
      choices: ['ses', 'aes', 'qes'],
      required: false,
      list: false,
      altersDynamicFields: false,
    },
    {
      key: 'sequential_signing',
      label: 'Sequential Signing',
      type: 'boolean',
      helpText:
        "If true, signatures will be requested in the order defined by the signatories' signing_order. Must be true when signature_type is qes.",
      required: true,
      list: false,
      altersDynamicFields: false,
    },
    {
      key: 'signing_message',
      label: 'Signing Message',
      type: 'text',
      helpText:
        "Message to include in the email sent to signatories. If not provided, the document's external_signatory_invitation_message will be used.",
      required: false,
      list: false,
      altersDynamicFields: false,
    },
  ];
};

const getTemplateFields = async (
  z: ZObject,
  bundle: Bundle<CreateFromTemplateInput>,
): Promise<PlainInputField[]> => {
  if (!bundle.inputData.template_uuid) {
    return [];
  }

  const template = await fetchTemplateDetails(z, bundle.inputData.template_uuid);
  const fields: PlainInputField[] = [];

  if (Array.isArray(template.parties) && template.parties.length > 0) {
    fields.push(...buildPartyInputFields(template.parties));
  }

  if (Array.isArray(template.dynamic_fields) && template.dynamic_fields.length > 0) {
    fields.push(...buildDynamicFieldInputFields(template.dynamic_fields));
  }

  return fields;
};

const perform = async (z: ZObject, bundle: Bundle<CreateFromTemplateInput>) => {
  // Fetch template to map template UUIDs to stable identifiers (reference/name),
  // since the document will have new UUIDs for its parties and dynamic fields.
  // template_uuid is a required input field, so Zapier always provides it here.
  const template = await fetchTemplateDetails(z, bundle.inputData.template_uuid as string);

  const createOptions = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/create-from-template`,
    method: 'POST',
    body: {
      name: bundle.inputData.name,
      template_uuid: bundle.inputData.template_uuid,
    },
  });

  const document = await z.request(createOptions).then(extractData<CreatedDocument>);
  const docUuid = document.uuid;

  // Build mapping: template UUID → reference/name → document UUID
  const templatePartyRefByUuid: Record<string, string | null | undefined> = {};
  for (const p of template.parties || []) {
    templatePartyRefByUuid[p.uuid] = p.reference;
  }
  const docPartyUuidByRef: Record<string, string> = {};
  for (const p of document.parties || []) {
    docPartyUuidByRef[p.reference] = p.uuid;
  }

  const templateFieldNameByUuid: Record<string, string> = {};
  for (const f of template.dynamic_fields || []) {
    templateFieldNameByUuid[f.uuid] = f.name;
  }
  const docFieldUuidByName: Record<string, string> = {};
  for (const f of document.dynamic_fields || []) {
    docFieldUuidByName[f.name] = f.uuid;
  }

  const partyUpdates = collectPartyUpdates(bundle.inputData);
  const dynFieldUpdates = collectDynamicFieldUpdates(bundle.inputData);

  const updatePromises: Promise<ApiItem>[] = [];

  for (const [templatePartyUuid, fields] of Object.entries(partyUpdates)) {
    const ref = templatePartyRefByUuid[templatePartyUuid];
    const docPartyUuid = ref ? docPartyUuidByRef[ref] : undefined;
    if (!docPartyUuid) continue;
    updatePromises.push(
      z
        .request(
          buildRequestOptions({
            url: `${API_BASE}/v1/api/documents/${docUuid}/parties/${docPartyUuid}`,
            method: 'PUT',
            body: fields,
          })
        )
        .then(extractData)
    );
  }

  for (const [templateFieldUuid, value] of Object.entries(dynFieldUpdates)) {
    const name = templateFieldNameByUuid[templateFieldUuid];
    const docFieldUuid = name ? docFieldUuidByName[name] : undefined;
    if (!docFieldUuid) continue;
    updatePromises.push(
      z
        .request(
          buildRequestOptions({
            url: `${API_BASE}/v1/api/documents/${docUuid}/dynamic-fields/${docFieldUuid}`,
            method: 'PUT',
            body: { value },
          })
        )
        .then(extractData)
    );
  }

  await Promise.all(updatePromises);

  // Create signatories (one per party, if email provided)
  const signatoryCreates = collectSignatoryCreates(bundle.inputData);
  const signatoryPromises: Promise<ApiItem>[] = [];

  for (const [templatePartyUuid, fields] of Object.entries(signatoryCreates)) {
    const ref = templatePartyRefByUuid[templatePartyUuid];
    const docPartyUuid = ref ? docPartyUuidByRef[ref] : undefined;
    if (!docPartyUuid) continue;
    signatoryPromises.push(
      z
        .request(
          buildRequestOptions({
            url: `${API_BASE}/v1/api/documents/${docUuid}/signatories`,
            method: 'POST',
            body: {
              party_uuid: docPartyUuid,
              email: fields.email,
              first_name: fields.first_name,
              last_name: fields.last_name,
              mobile_phone: fields.mobile_phone,
              title: fields.title,
            },
          })
        )
        .then(extractData)
    );
  }

  if (signatoryPromises.length > 0) {
    await Promise.all(signatoryPromises);
  }

  // Move to signing stage if requested
  if (bundle.inputData.move_to_signing) {
    const signingOptions = buildRequestOptions({
      url: `${API_BASE}/v1/api/documents/${docUuid}/stage-transitions/signing`,
      method: 'POST',
      body: {
        signature_type: bundle.inputData.signature_type,
        sequential_signing: bundle.inputData.sequential_signing,
        message: bundle.inputData.signing_message,
      },
    });

    return z.request(signingOptions).then(extractData);
  }

  return document;
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      {
        key: 'name',
        label: 'Document Name',
        type: 'string',
        helpText:
          "The new document's name. If omitted, the name of the template will be used as the new document's name.",
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      templateUuidField('UUID of the template to use as a basis for the new document.'),
      getTemplateFields,
      {
        key: 'move_to_signing',
        label: 'Move to Signing Stage',
        type: 'boolean',
        helpText:
          'If true, the document will be moved to the signing stage immediately after creation. All mandatory fields must be set and signatories must be specified.',
        required: false,
        list: false,
        altersDynamicFields: true,
      },
      getSigningFields,
    ],
    sample: {
      uuid: '123456-1234-5678-1234-123456789',
      name: 'Letter of intent',
      document_type: 'contract',
      signature_type: null,
      sequential_signing: false,
      origin: 'template',
      stage: 'draft',
      locale: 'en-US',
      external_signatory_invitation_message: null,
      created_at: '2025-07-01T07:53:17Z',
      updated_at: '2025-07-01T07:53:18Z',
      archived_at: null,
      parties: [
        {
          uuid: '123456-abcd-1234-5678-123456789',
          entity_type: 'business',
          entity_name: 'acme',
          address: 'Business-Street 1/2/3\n1010 Vienna',
          scope: 'internal',
          is_ready_for_signing: false,
          ready_for_signing_at: null,
          created_at: '2025-07-01T07:53:17Z',
          updated_at: '2025-07-01T07:53:17Z',
          reference: 'ACME Inc.',
        },
        {
          uuid: '123456-efgh-1234-5678-123456789',
          entity_type: null,
          entity_name: null,
          address: null,
          scope: 'internal_and_external',
          is_ready_for_signing: false,
          ready_for_signing_at: null,
          created_at: '2025-07-01T07:53:17Z',
          updated_at: '2025-07-01T07:53:17Z',
          reference: 'Partei (extern)',
        },
      ],
      teams: [],
      signatories: [],
      dynamic_fields: [
        {
          uuid: '123123-1234-5678-1234-12345678',
          type: 'textarea',
          name: 'intended subject',
          scope: 'internal',
          settings: null,
          autofill_type: null,
          format: null,
          select_values: null,
          is_mandatory: true,
          question: null,
          question_external: null,
          value: null,
          order: null,
        },
        {
          uuid: '456456-1234-5678-1234-123456789',
          type: 'duration',
          name: 'expiration date',
          scope: 'internal',
          settings: null,
          autofill_type: null,
          format: null,
          select_values: null,
          is_mandatory: true,
          question: null,
          question_external: null,
          value: null,
          order: null,
        },
        {
          uuid: 'ijkl-1234-5678-1234-123456789',
          type: 'currency',
          name: 'penalty',
          scope: 'internal',
          settings: { currencies: ['USD'] },
          autofill_type: null,
          format: {
            decimals: '2',
            decimal_separator: ',',
            thousands_separator: '.',
          },
          select_values: null,
          is_mandatory: false,
          question: null,
          question_external: null,
          value: null,
          order: null,
        },
      ],
      metadata_values: [
        {
          uuid: '1111-1234-5678-1234-123456789',
          metadata: {
            uuid: '2222-1234-5678-12345-123456789',
            type: 'system_autofilled',
            value_type: 'timestamp',
            name: 'created_date',
            display_name: 'Created Date',
            settings: null,
            select_values: null,
            always_exists: true,
            description:
              'The created date refers to the date the contract was initially drafted.',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'autofilled',
          value: '2025-07-01T07:53:17+00:00',
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: null,
          computed_value: null,
          is_attached: false,
          computed_at: null,
        },
        {
          uuid: '3333-1234-5678-1234-123456789',
          metadata: {
            uuid: '4444-1234-5678-1234-123456789',
            type: 'system_computed',
            value_type: 'duration',
            name: 'draft_duration',
            display_name: 'Draft Duration',
            settings: null,
            select_values: null,
            always_exists: true,
            description:
              'The draft duration refers to the time span between the initial creation of the document and the day the review stage was reached.',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'computed',
          value: null,
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: 'missing_information',
          computed_value: null,
          is_attached: false,
          computed_at: '2025-07-01T07:53:17Z',
        },
        {
          uuid: '5555-1234-5678-1234-123456789',
          metadata: {
            uuid: '6666-1234-5678-1234-123456789',
            type: 'system_autofilled',
            value_type: 'timestamp',
            name: 'review_date',
            display_name: 'Review Date',
            settings: null,
            select_values: null,
            always_exists: true,
            description:
              'The review date refers to the date the contract reached stage review.',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'autofilled',
          value: null,
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: null,
          computed_value: null,
          is_attached: false,
          computed_at: null,
        },
        {
          uuid: '7777-1234-5678-1234-123456789',
          metadata: {
            uuid: '8888-1234-5678-1234-123456789',
            type: 'system_computed',
            value_type: 'duration',
            name: 'review_duration',
            display_name: 'Review Duration',
            settings: null,
            select_values: null,
            always_exists: true,
            description:
              'The review duration refers to the time span between the document reached stage review and the date the signing phase started.',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'computed',
          value: null,
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: 'missing_information',
          computed_value: null,
          is_attached: false,
          computed_at: '2025-07-01T07:53:17Z',
        },
        {
          uuid: '9999-1234-5678-1234-123456789',
          metadata: {
            uuid: '1212-1234-5678-1234-123456789',
            type: 'system_autofilled',
            value_type: 'timestamp',
            name: 'signing_date',
            display_name: 'Signing Date',
            settings: null,
            select_values: null,
            always_exists: true,
            description:
              'The signing date refers to the date the contract reached stage signing.',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'autofilled',
          value: null,
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: null,
          computed_value: null,
          is_attached: false,
          computed_at: null,
        },
      ],
      tags: [
        {
          uuid: '8b406dbc-9ac6-46bd-a5ef-f4a08c276ed5',
          name: 'banking',
          color: '#7d1f83',
        },
      ],
    },
    outputFields: [
      ...stageTransitionCoreOutputFields,
      ...createDocumentPartyOutputFields,
      ...createDocumentDynamicFieldOutputFields,
      {
        key: 'dynamic_fields[]settings__currencies[]0',
        label: 'Dynamic Field Currency',
        type: 'string',
      },
      {
        key: 'dynamic_fields[]settings__currencies[]1',
        label: 'Dynamic Field Currency',
      },
      {
        key: 'dynamic_fields[]settings__currencies[]2',
        label: 'Dynamic Field Currency',
      },
      {
        key: 'dynamic_fields[]format__decimals',
        label: 'Dynamic Field Format Decimals',
        type: 'integer',
      },
      {
        key: 'dynamic_fields[]format__decimal_separator',
        label: 'Dynamic Field Format Decimal Separator',
      },
      {
        key: 'dynamic_fields[]format__thousands_separator',
        label: 'Dynamic Field Format Thousands Separator',
      },
      ...stageTransitionMetadataOutputFields,
      ...tagOutputFields,
    ],
  },
  display: {
    description: 'Create a new document from an existing template.',
    hidden: false,
    label: 'Create Document From Template',
  },
  key: 'create_document_from_template',
  noun: 'Document',
} satisfies Create;
