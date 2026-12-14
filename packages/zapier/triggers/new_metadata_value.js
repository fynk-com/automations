const { API_BASE, buildRequestOptions, mapListResponse } = require('../shared/request');
const { documentUuidField } = require('../shared/input_fields');
const { metadataValueOutputFields } = require('../shared/output_fields');
const { metadataValueSample } = require('../shared/samples');

const perform = async (z, bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/metadata-values`,
  });
  return z.request(options).then(mapListResponse);
};

module.exports = {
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
};
