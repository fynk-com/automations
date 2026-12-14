const { API_BASE, buildRequestOptions, mapListResponse } = require('../shared/request');
const { documentUuidField } = require('../shared/input_fields');
const { signatoryOutputFields } = require('../shared/output_fields');
const { signatorySample } = require('../shared/samples');

const perform = async (z, bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/signatories`,
  });
  return z.request(options).then(mapListResponse);
};

module.exports = {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document you want to monitor for new signatories.'),
    ],
    sample: signatorySample,
    outputFields: signatoryOutputFields,
  },
  display: {
    description: 'Triggers when a new signatory is added to a document.',
    hidden: false,
    label: 'New Signatory',
  },
  key: 'new_signatory',
  noun: 'Signatory',
};
