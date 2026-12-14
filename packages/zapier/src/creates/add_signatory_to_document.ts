import type { Bundle, Create, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/signatories`,
    method: 'POST',
    body: {
      party_uuid: bundle.inputData.party_uuid,
      email: bundle.inputData.email,
      first_name: bundle.inputData.first_name,
      last_name: bundle.inputData.last_name,
      mobile_phone: bundle.inputData.mobile_phone,
      title: bundle.inputData.title,
    },
  });

  return z.request(options).then(extractData);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document to which a signatory should be added.'),
      {
        key: 'party_uuid',
        label: 'Party UUID',
        type: 'string',
        helpText:
          'The unique identifier of the party to which the signatory should be added.',
        dynamic: 'new_party.uuid.reference',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'email',
        label: 'Email',
        type: 'string',
        helpText: 'The email address of the signatory.',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'first_name',
        label: 'First Name',
        type: 'string',
        helpText: 'The first name of the signatory.',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'last_name',
        label: 'Last Name',
        type: 'string',
        helpText: 'The last name of the signatory.',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'mobile_phone',
        label: 'Mobile Phone',
        type: 'string',
        helpText: 'The mobile phone number of the signatory.',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'title',
        label: 'Title / Position',
        type: 'string',
        helpText: 'The title or position of the signatory.',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
    ],
    sample: {
      uuid: '123456789-1234-5678-1234-123456789',
      first_name: 'John',
      last_name: 'Thompson',
      email: 'john@thompson.test',
      mobile_phone: null,
      title: 'Tester',
      profile_photo_url:
        'https://ui-avatars.com/api/?name=JT&color=075985&background=DBF2FC',
      party_uuid: '123456789-1234-5678-1234-123456789',
      signing_order: 2,
      has_account_user: false,
    },
    outputFields: [
      { key: 'uuid', label: 'Signatory UUID' },
      { key: 'first_name', label: 'Signatory First Name' },
      { key: 'last_name', label: 'Signatory Last Name' },
      { key: 'email', label: 'Signatory Email' },
      { key: 'mobile_phone', label: 'Signatory Mobile Phone Number' },
      { key: 'title', label: 'Signatory Title / Position' },
      { key: 'profile_photo_url', label: 'Signatory Profile Photo URL' },
      { key: 'party_uuid', label: 'Signatory Party UUID' },
      {
        key: 'signing_order',
        label: 'Signatory Signing Order',
        type: 'integer',
      },
      {
        key: 'has_account_user',
        label: 'Does Signatory Have Account User?',
        type: 'boolean',
      },
    ],
  },
  display: {
    description: 'Adds a signatory to a party of a document.',
    hidden: false,
    label: 'Add Signatory to Document',
  },
  key: 'add_signatory_to_document',
  noun: 'Signatory',
} satisfies Create;
