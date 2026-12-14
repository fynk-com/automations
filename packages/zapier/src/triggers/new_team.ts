import type { Bundle, Trigger, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/teams`,
    params: { page: bundle.meta.page + 1 },
  });
  return z.request(options).then(mapListResponse);
};

export default {
  operation: {
    perform: perform,
    canPaginate: true,
    sample: {
      id: '281b685e-4b29-4618-8231-3822537b139d',
      uuid: '281b685e-4b29-4618-8231-3822537b139d',
      name: 'HR',
    },
    outputFields: [
      { key: 'id', label: 'Team UUID' },
      { key: 'uuid', label: 'Team UUID' },
      { key: 'name', label: 'Team Name' },
    ],
  },
  display: {
    description: 'Triggers when a new team is available (used for dropdowns).',
    hidden: true,
    label: 'New Team',
  },
  key: 'new_team',
  noun: 'Team',
} satisfies Trigger;
