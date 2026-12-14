const { API_BASE, buildRequestOptions, mapListResponse } = require('../shared/request');

const perform = async (z, bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/tags`,
    params: { page: bundle.meta.page + 1 },
  });
  return z.request(options).then(mapListResponse);
};

module.exports = {
  operation: {
    perform: perform,
    canPaginate: true,
    sample: {
      id: '58ac52bb-8885-4580-88c1-7a7bc772c87d',
      uuid: '58ac52bb-8885-4580-88c1-7a7bc772c87d',
      name: 'Warranty',
      color: '#615fff',
    },
    outputFields: [
      { key: 'id', label: 'Tag UUID' },
      { key: 'uuid', label: 'Tag UUID' },
      { key: 'name', label: 'Tag Name' },
      { key: 'color', label: 'Tag Color' },
    ],
  },
  display: {
    description: 'Triggers when a new tag is available (used for dropdowns).',
    hidden: true,
    label: 'New Tag',
  },
  key: 'new_tag',
  noun: 'Tag',
};
