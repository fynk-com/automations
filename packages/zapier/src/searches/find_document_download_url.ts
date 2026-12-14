import type { Bundle, Search, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/revisions/latest/pdf`,
  });
  return z.request(options).then((response) => [extractData(response)]);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('Enter the document UUID for which the download URL should be retrieved.'),
    ],
    sample: {
      uuid: '123456789-1234-5678-1234-123456789',
      document_name: 'Letter of Intent',
      pdf_url:
        'https://s3.eu-central-1.amazonaws.com/fynk-production/accounts/123456789-1234-5678-123456789/documents/123456789-1234-5678-123456789/document_revisions/123456/export.pdf',
      created_at: '2025-07-04T04:40:31Z',
    },
    outputFields: [
      { key: 'uuid', label: 'Document UUID' },
      { key: 'document_name', label: 'Document Name' },
      { key: 'pdf_url', label: 'Document PDF URL' },
      { key: 'created_at', label: 'Document Creation Date' },
    ],
  },
  display: {
    description:
      'Find the download URL of the latest revision of the document.',
    hidden: false,
    label: 'Find Document Download URL',
  },
  key: 'find_document_download_url',
  noun: 'Document',
} satisfies Search;
