const { API_BASE, buildRequestOptions, mapListResponse } = require('../shared/request');
const { documentUuidField } = require('../shared/input_fields');
const { partyOutputFields } = require('../shared/output_fields');
const { partySample } = require('../shared/samples');

const perform = async (z, bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/parties`,
  });
  return z.request(options).then(mapListResponse);
};

module.exports = {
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
};
