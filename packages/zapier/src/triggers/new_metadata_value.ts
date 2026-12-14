import type { Bundle, Trigger, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { metadataValueOutputFields } from '../shared/output_fields.js';
import { metadataValueSample } from '../shared/samples.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/metadata-values`,
  });
  return z.request(options).then(mapListResponse);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document for which to list metadata values.'),
    ],
    sample: metadataValueSample,
    outputFields: metadataValueOutputFields,
  },
  display: {
    description: 'Triggers when a document has a new metadata value.',
    hidden: true,
    label: 'New Metadata Value',
  },
  key: 'new_metadata_value',
  noun: 'Metadata Value',
} satisfies Trigger;
