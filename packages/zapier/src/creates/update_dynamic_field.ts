import type { Bundle, Create, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';
import { dynamicFieldOutputFields } from '../shared/output_fields.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/dynamic-fields/${bundle.inputData.dynamic_field}`,
    method: 'PUT',
    body: {
      value: bundle.inputData.value,
    },
  });

  return z.request(options).then(extractData);
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document that contains the dynamic field.'),
      {
        key: 'dynamic_field',
        label: 'Dynamic Field UUID',
        type: 'string',
        helpText:
          'The UUID of the dynamic field to update. You can view available fields using the List Dynamic Fields of Document action.',
        dynamic: 'new_dynamic_field.uuid.name',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
      {
        key: 'value',
        label: 'Value',
        type: 'string',
        helpText:
          'The value the dynamic field should take. The content of the value field depends on the type of the dynamic field. [Refer to the full table](https://app.fynk.com/v1/docs#/operations/v1.documents.dynamic-fields.update#value-format) to see all available types and how values need to be formatted for each.',
        required: false,
        list: false,
        altersDynamicFields: false,
      },
    ],
    sample: {
      uuid: '123456-1234-5678-1234-123456789',
      type: 'textarea',
      name: 'intended subject',
      scope: 'internal',
      settings: null,
      autofill_type: null,
      format: null,
      select_values: null,
      is_mandatory: true,
      question: null,
      question_external: null,
      value: 'Offer',
      order: null,
    },
    outputFields: dynamicFieldOutputFields.filter((f) => f.key !== 'id'),
  },
  display: {
    description: 'Update a dynamic field of a document.',
    hidden: false,
    label: 'Update Dynamic Field',
  },
  key: 'update_dynamic_field',
  noun: 'Dynamic Field',
} satisfies Create;
