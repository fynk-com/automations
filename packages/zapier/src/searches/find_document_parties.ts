import type { Bundle, Search, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { partyOutputFields } from '../shared/output_fields.js';
import { partySample } from '../shared/samples.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/parties`,
  });
  return z.request(options).then(mapListResponse);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The document UUID for which the parties should be listed.'),
    ],
    sample: partySample,
    outputFields: partyOutputFields,
  },
  display: {
    description: 'Finds the parties associated with a document.',
    hidden: false,
    label: 'Find Document Parties',
  },
  key: 'find_document_parties',
  noun: 'Party',
} satisfies Search;
