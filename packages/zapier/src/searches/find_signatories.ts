import type { Bundle, Search, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { signatoryOutputFields } from '../shared/output_fields.js';
import { signatorySample } from '../shared/samples.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/signatories`,
  });
  return z.request(options).then(mapListResponse);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document for which signatories should be found.'),
    ],
    sample: signatorySample,
    outputFields: signatoryOutputFields,
  },
  display: {
    description: 'Finds the signatories of a document.',
    hidden: false,
    label: 'Find Signatories',
  },
  key: 'find_signatories',
  noun: 'Signatory',
} satisfies Search;
