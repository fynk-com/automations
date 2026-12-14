import type { Bundle, Create, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { stageTransitionCoreOutputFields, stageTransitionPartyOutputFields, stageTransitionMetadataOutputFields } from '../shared/output_fields.js';
import { stageTransitionMetadataValuesSample } from '../shared/samples.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/stage-transitions/review`,
    method: 'POST',
    body: {},
  });

  return z.request(options).then(extractData);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document that should be moved to the review stage.'),
    ],
    sample: {
      uuid: '123456-1234-5678-1234-123456789',
      name: 'Test Template',
      document_type: 'contract',
      signature_type: null,
      sequential_signing: false,
      origin: 'template',
      stage: 'review',
      locale: 'en-US',
      external_signatory_invitation_message: null,
      created_at: '2025-07-02T16:07:10Z',
      updated_at: '2025-07-02T16:07:27Z',
      archived_at: null,
      parties: [
        {
          uuid: '123456-1234-5678-1234-123456789',
          reference: 'fynk',
          entity_type: 'business',
          entity_name: 'fynk',
          address: 'Heinrichsstra\u00dfe 2/1/8\n1010 Wien',
          scope: 'internal',
          is_ready_for_signing: false,
          ready_for_signing_at: null,
          created_at: '2025-07-02T16:07:11Z',
          updated_at: '2025-07-02T16:07:11Z',
        },
      ],
      teams: [],
      signatories: [],
      dynamic_fields: [],
      metadata_values: stageTransitionMetadataValuesSample,
      tags: [],
    },
    outputFields: [
      ...stageTransitionCoreOutputFields,
      ...stageTransitionPartyOutputFields,
      ...stageTransitionMetadataOutputFields,
    ],
  },
  display: {
    description: 'Move the status of a document to review stage.',
    hidden: false,
    label: 'Move Document to Review Stage',
  },
  key: 'move_document_to_review_stage',
  noun: 'Document',
} satisfies Create;
