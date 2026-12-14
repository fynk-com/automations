import type { Bundle, Create, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { stageTransitionCoreOutputFields, stageTransitionPartyOutputFields, stageTransitionSignatoryOutputFields, stageTransitionMetadataOutputFields } from '../shared/output_fields.js';
import { stageTransitionMetadataValuesSample } from '../shared/samples.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/stage-transitions/signing`,
    method: 'POST',
    body: {
      signature_type: bundle.inputData.signature_type,
      sequential_signing: bundle.inputData.sequential_signing,
      message: bundle.inputData.message,
    },
  });

  return z.request(options).then(extractData);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document that should be moved to the signing stage.'),
      {
        key: 'signature_type',
        label: 'Signature Type',
        type: 'string',
        helpText:
          "The signature type used for the signing process will be decided using this priority:\n\n1. If the document has a non-null ``signature_type`` assigned, this type will be used. The ``signature_type`` parameter to this request may be sent, but the request will be rejected if the value sent does not match the document's assigned signature_type.\n\n2. If the document's ``signature_type`` is null and the ``signature_type`` parameter is sent in this request, that signature type will be used.\n\n3. If the document's ``signature_type`` is null and no ``signature_type`` parameter is sent, the **Default signature type** from your fynk account's general settings will be used.",
        choices: ['ses', 'aes', 'qes'],
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'sequential_signing',
        label: 'Sequential Signing',
        type: 'boolean',
        helpText:
          "If true, signatures will be requested in the order defined by the signatories' ``signing_order``. If this parameter is not sent, the value from the document will be used. Must be true when ``signature_type`` is ``qes``.",
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'message',
        label: 'Message',
        type: 'text',
        helpText:
          "Message to include in the email sent to the document's signatories. This is included in addition to the default email text provided by fynk. If ``message`` is not provided, the document's ``external_signatory_invitation_message`` will be used.",
        required: false,
        list: false,
        altersDynamicFields: false,
      },
    ],
    sample: {
      uuid: '123456-1234-5678-1234-123456789',
      name: 'Test Template',
      document_type: 'contract',
      signature_type: null,
      sequential_signing: false,
      origin: 'template',
      stage: 'signing',
      locale: 'en-US',
      external_signatory_invitation_message: null,
      created_at: '2025-07-02T16:07:10Z',
      updated_at: '2025-07-02T16:21:45Z',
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
      signatories: [
        {
          uuid: '123456-1234-5678-1234-123456789',
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@doe.com',
          title: null,
          profile_photo_url:
            'https://ui-avatars.com/api/?name=J+D&color=6B21A8&background=F2E6FE',
          party_uuid: '123456-1234-5678-1234-123456789',
          signing_order: 1,
          has_account_user: true,
        },
      ],
      dynamic_fields: [],
      metadata_values: stageTransitionMetadataValuesSample,
      tags: [],
    },
    outputFields: [
      ...stageTransitionCoreOutputFields,
      ...stageTransitionPartyOutputFields,
      ...stageTransitionSignatoryOutputFields,
      ...stageTransitionMetadataOutputFields,
    ],
  },
  display: {
    description: 'Move the status of a document to signing stage.',
    hidden: false,
    label: 'Move Document to Signing Stage',
  },
  key: 'move_document_to_signing_stage',
  noun: 'Document',
} satisfies Create;
