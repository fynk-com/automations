const { API_BASE, buildRequestOptions, mapListResponse } = require('../shared/request');
const { documentUuidField } = require('../shared/input_fields');
const { dynamicFieldOutputFields } = require('../shared/output_fields');
const { dynamicFieldSample } = require('../shared/samples');

const perform = async (z, bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/dynamic-fields`,
  });
  return z.request(options).then(mapListResponse);
};

module.exports = {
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
};
