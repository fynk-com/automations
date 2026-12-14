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
    description: 'Finds all metadata values of a document.',
    hidden: false,
    label: 'Find Document Metadata Values',
  },
  key: 'find_document_metadata_values',
  noun: 'Metadata Value',
};
