import type { Bundle, HttpResponse, Search, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';
import type { ApiItem, ApiResponse } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { metadataValueOutputFields } from '../shared/output_fields.js';
import { metadataValueSample } from '../shared/samples.js';

interface MetadataValue extends ApiItem {
  metadata: { name: string };
}

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/metadata-values`,
  });
  return z.request(options).then((response: HttpResponse<ApiResponse<MetadataValue[]>>) => {
    return mapListResponse(response).filter(
      (meta) => meta.metadata.name === bundle.inputData.metadata_name
    );
  });
};

export default {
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
} satisfies Search;
