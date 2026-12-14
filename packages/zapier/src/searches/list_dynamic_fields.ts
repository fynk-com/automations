import type { Bundle, Search, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { dynamicFieldOutputFields } from '../shared/output_fields.js';
import { dynamicFieldSample } from '../shared/samples.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/dynamic-fields`,
  });
  return z.request(options).then(mapListResponse);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document for which to list dynamic fields.'),
    ],
    sample: dynamicFieldSample,
    outputFields: dynamicFieldOutputFields,
  },
  display: {
    description: 'Finds all dynamic fields for the selected document.',
    hidden: false,
    label: 'Find Dynamic Fields',
  },
  key: 'list_dynamic_fields',
  noun: 'Dynamic Field',
} satisfies Search;
