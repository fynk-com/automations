import type { Bundle, Trigger, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents`,
    params: {
      'filter[stages]': 'signed',
      page: bundle.meta.page + 1,
    },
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
      name: 'Signed Document',
      document_type: 'contract',
      origin: 'template',
      stage: 'signed',
      locale: 'en-US',
      created_at: '2025-07-03T05:21:43Z',
      updated_at: '2025-07-03T10:24:38Z',
      archived_at: null,
      parties: [
        {
          uuid: '123456-1234-5678-1234-123456789',
          reference: 'ACME Inc.',
          entity_type: 'business',
          entity_name: 'acme',
          address: 'Business-Street 1/2/3\n1010 Wien',
          scope: 'internal',
          is_ready_for_signing: false,
          ready_for_signing_at: null,
          created_at: '2025-07-03T05:21:43Z',
          updated_at: '2025-07-03T05:21:43Z',
        },
        {
          uuid: '123456-1234-5678-1234-123456789',
          reference: 'Party (external)',
          entity_type: null,
          entity_name: null,
          address: null,
          scope: 'internal_and_external',
          is_ready_for_signing: false,
          ready_for_signing_at: null,
          created_at: '2025-07-03T05:21:43Z',
          updated_at: '2025-07-03T05:21:43Z',
        },
      ],
      links: {
        show: 'https://app.fynk.com/v1/api/documents/123456-1234-5678-1234-123456789',
        latest_revision_pdf:
          'https://app.fynk.com/v1/api/documents/123456-1234-5678-1234-123456789/revisions/latest/pdf',
        latest_revision_pdf_download:
          'https://app.fynk.com/v1/api/documents/123456-1234-5678-1234-123456789/revisions/latest/pdf/download',
      },
    },
    outputFields: [
      { key: 'id', label: 'Document UUID' },
      { key: 'uuid', label: 'Document UUID' },
      { key: 'name', label: 'Document Name' },
      { key: 'document_type', label: 'Document Type' },
      { key: 'origin', label: 'Document Origin' },
      { key: 'stage', label: 'Document Stage' },
      { key: 'locale', label: 'Document Locale' },
      { key: 'created_at', label: 'Document Creation Date', type: 'datetime' },
      { key: 'updated_at', label: 'Document Updated Date', type: 'datetime' },
      { key: 'archived_at', label: 'Document Archived Date', type: 'datetime' },
      { key: 'parties[]uuid', label: 'Document Party UUID' },
      { key: 'parties[]reference', label: 'Document Party Name' },
      { key: 'parties[]entity_type', label: 'Document Party Entity Type' },
      { key: 'parties[]entity_name', label: 'Document Party Entity Name' },
      { key: 'parties[]address', label: 'Document Party Address' },
      { key: 'parties[]scope', label: 'Document Party Scope' },
      {
        key: 'parties[]is_ready_for_signing',
        label: 'Is Document Party Ready For Signing?',
        type: 'boolean',
      },
      {
        key: 'parties[]ready_for_signing_at',
        label: 'Document Party Ready For Signing Date',
        type: 'datetime',
      },
      {
        key: 'parties[]created_at',
        label: 'Document Party Creation Date',
        type: 'datetime',
      },
      {
        key: 'parties[]updated_at',
        label: 'Document Party Updated Date',
        type: 'datetime',
      },
      { key: 'links__show', label: 'Document Links' },
      {
        key: 'links__latest_revision_pdf',
        label: 'Document Latest Revision PDF Link',
      },
      {
        key: 'links__latest_revision_pdf_download',
        label: 'Document Latest Revision PDF Download Link',
      },
    ],
  },
  display: {
    description: 'Triggers when a document is signed.',
    hidden: false,
    label: 'New Signed Document',
  },
  key: 'new_signed_document',
  noun: 'Document',
} satisfies Trigger;
