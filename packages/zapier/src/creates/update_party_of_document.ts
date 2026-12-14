import type { Bundle, Create, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/parties/${bundle.inputData.party}`,
    method: 'PUT',
    body: {
      reference: bundle.inputData.reference,
      entity_type: bundle.inputData.entity_type,
      entity_name: bundle.inputData.entity_name,
      address: bundle.inputData.address,
      scope: bundle.inputData.scope,
    },
  });

  return z.request(options).then(extractData);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document for which the party should be updated.'),
      {
        key: 'party',
        label: 'Party UUID',
        type: 'string',
        helpText: 'The UUID of the party that should be updated.',
        dynamic: 'new_party.uuid.reference',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'reference',
        label: 'Reference',
        type: 'string',
        helpText: 'A generic reference of the party (eg. Employer).',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'entity_type',
        label: 'Entity Type',
        type: 'string',
        helpText: 'The type of entity this party represents.',
        choices: ['business', 'person'],
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'entity_name',
        label: 'Entity Name',
        type: 'string',
        helpText: 'The name of the party (business or person).',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'address',
        label: 'Address',
        type: 'string',
        helpText: 'The address of the party.',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'scope',
        label: 'Scope',
        type: 'string',
        helpText:
          "When this is internal_and_external, collaborators from this party [may change the party's information](https://app.fynk.com/v1/docs#/operations/v1.documents.parties.update#request-body).",
        choices: ['internal', 'internal_and_external'],
        required: false,
        list: false,
        altersDynamicFields: false,
      },
    ],
    sample: {
      uuid: '123456789-1234-5678-1234-123456789',
      reference: 'Generic Party',
      entity_type: 'business',
      entity_name: 'Business Inc.',
      address: 'Business Street 123/4',
      scope: 'internal_and_external',
      is_internal_party: false,
      is_ready_for_signing: false,
      ready_for_signing_at: null,
      created_at: '2025-07-24T12:54:30Z',
      updated_at: '2025-07-24T12:56:16Z',
      signatories: [],
    },
    outputFields: [
      { key: 'uuid', label: 'Party UUID' },
      { key: 'reference', label: 'Party Reference' },
      { key: 'entity_type', label: 'Party Entity Type' },
      { key: 'entity_name', label: 'Party Entity Name' },
      { key: 'address', label: 'Party Address' },
      { key: 'scope', label: 'Party Scope' },
      {
        key: 'is_internal_party',
        label: 'Is Party Internal?',
        type: 'boolean',
      },
      {
        key: 'is_ready_for_signing',
        label: 'Is Party Ready For Signing?',
        type: 'boolean',
      },
      {
        key: 'ready_for_signing_at',
        label: 'Party Ready For Signing Date',
        type: 'datetime',
      },
      { key: 'created_at', label: 'Party Creation Date', type: 'datetime' },
      { key: 'updated_at', label: 'Party Updated Date', type: 'datetime' },
    ],
  },
  display: {
    description: 'Update a party of a document.',
    hidden: false,
    label: 'Update Party of Document',
  },
  key: 'update_party_of_document',
  noun: 'Party',
} satisfies Create;
