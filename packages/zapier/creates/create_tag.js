const { API_BASE, buildRequestOptions, extractData } = require('../shared/request');

const perform = async (z, bundle) => {
  return z
    .request(buildRequestOptions({
      url: `${API_BASE}/v1/api/tags`,
      method: 'POST',
      body: {
        name: bundle.inputData.name,
        color: bundle.inputData.color,
      },
    }))
    .then(extractData);
};

module.exports = {
  operation: {
    perform,
    inputFields: [
      {
        key: 'name',
        label: 'Tag Name',
        type: 'string',
        required: true,
        helpText: 'The name of the tag (max 40 characters).',
      },
      {
        key: 'color',
        label: 'Color',
        type: 'string',
        required: true,
        helpText: 'Hex color code for the tag (e.g., "#615fff").',
      },
    ],
    sample: {
      uuid: '58ac52bb-8885-4580-88c1-7a7bc772c87d',
      name: 'Warranty',
      color: '#615fff',
    },
    outputFields: [
      { key: 'uuid', label: 'Tag UUID' },
      { key: 'name', label: 'Tag Name' },
      { key: 'color', label: 'Tag Color' },
    ],
  },
  display: {
    description: 'Create a new tag in your fynk account.',
    hidden: false,
    label: 'Create Tag',
  },
  key: 'create_tag',
  noun: 'Tag',
};
