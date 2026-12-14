import type { Bundle, Trigger, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/templates`,
    params: { page: bundle.meta.page + 1 },
  });
  return z.request(options).then(mapListResponse);
};

export default {
  operation: {
    perform: perform,
    canPaginate: true,
    sample: {
      id: '123456-1234-5678-1234-123456789',
      uuid: '123456-1234-5678-1234-123456789',
      name: 'Letter of Intent',
      locale: 'en-US',
      published: true,
      document_type: 'contract',
      signature_type: null,
      sequential_signing: false,
      created_at: '2025-06-30T14:18:42Z',
      updated_at: '2025-06-30T14:28:11Z',
      archived_at: null,
      parties: [
        {
          uuid: '123456-1234-5678-1234-123456789',
          reference: 'ACME Inc.',
          entity_type: 'business',
          entity_name: 'acme',
          address: 'Business-Street 1/2/3\n1010 Wien',
          scope: 'internal',
          created_at: '2025-06-30T14:18:42Z',
          updated_at: '2025-06-30T14:18:42Z',
        },
      ],
      links: {
        show: 'https://app.fynk.com/v1/api/templates/123456-1234-5678-1234-123456789',
      },
    },
    outputFields: [
      { key: 'id', label: 'Template UUID' },
      { key: 'uuid', label: 'Template UUID' },
      { key: 'name', label: 'Template Name' },
      { key: 'locale', label: 'Template Locale' },
      { key: 'published', label: 'Is Template Published?', type: 'boolean' },
      { key: 'document_type', label: 'Document Type' },
      { key: 'signature_type', label: 'Signature Type' },
      {
        key: 'sequential_signing',
        label: 'Use Sequential Signing?',
        type: 'boolean',
      },
      { key: 'created_at', type: 'datetime', label: 'Template Creation Date' },
      { key: 'updated_at', type: 'datetime', label: 'Template Updated Date' },
      { key: 'archived_at', type: 'datetime', label: 'Template Archived Date' },
      { key: 'parties[]uuid', label: 'Template Party UUID' },
      { key: 'parties[]reference', label: 'Template Party Name' },
      { key: 'parties[]entity_type', label: 'Template Party Entity Type' },
      { key: 'parties[]entity_name', label: 'Template Party Entity Name' },
      { key: 'parties[]address', label: 'Template Party Address' },
      { key: 'parties[]scope', label: 'Template Party Scope' },
      {
        key: 'parties[]created_at',
        label: 'Template Party Creation Date',
        type: 'datetime',
      },
      {
        key: 'parties[]updated_at',
        label: 'Template Party Updated Date',
        type: 'datetime',
      },
      { key: 'links__show', label: 'Template Link' },
    ],
  },
  display: {
    description: 'Triggers when a new template is created.',
    hidden: false,
    label: 'New Template',
  },
  key: 'new_template',
  noun: 'Template',
} satisfies Trigger;
