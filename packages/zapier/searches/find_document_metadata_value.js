const { API_BASE, buildRequestOptions, mapListResponse } = require('../shared/request');
const { documentUuidField } = require('../shared/input_fields');
const { metadataValueOutputFields } = require('../shared/output_fields');
const { metadataValueSample } = require('../shared/samples');

const perform = async (z, bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/metadata-values`,
  });
  return z.request(options).then((response) => {
    return mapListResponse(response).filter(
      (meta) => meta.metadata.name === bundle.inputData.metadata_name
    );
  });
};

module.exports = {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document for which to list the metadata value.'),
      {
        key: 'metadata_name',
        label: 'Metadata Name',
        type: 'string',
        helpText:
          'The name of the Metadata the document should be searched for.',
        dynamic: 'new_metadata_value.metadata__name.metadata__display_name',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
    ],
    sample: metadataValueSample,
    outputFields: metadataValueOutputFields,
  },
  display: {
    description: 'Finds a specific metadata value of a document.',
    hidden: false,
    label: 'Find Document Metadata Value',
  },
  key: 'find_document_metadata_value',
  noun: 'Metadata Value',
};
