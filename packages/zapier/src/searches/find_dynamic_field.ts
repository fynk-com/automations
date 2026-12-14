import type { Bundle, Search, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, mapListResponse } from '../shared/request.js';
import { documentUuidField } from '../shared/input_fields.js';

const perform = async (z: ZObject, bundle: Bundle) => {
  const options = buildRequestOptions({
    url: `${API_BASE}/v1/api/documents/${bundle.inputData.document}/dynamic-fields`,
  });
  return z.request(options).then((response) => {
    return mapListResponse(response).filter(
      (field) => field.name === bundle.inputData.dynamic_field
    );
  });
};

export default {
  operation: {
    perform: perform,
    inputFields: [
      documentUuidField('The UUID of the document for which to list the dynamic field.'),
      {
        key: 'dynamic_field',
        label: 'Dynamic Field',
        type: 'string',
        helpText: 'The dynamic field to retrieve from the document.',
        dynamic: 'new_dynamic_field.name.name',
        required: true,
        list: false,
        altersDynamicFields: false,
      },
    ],
    sample: {
      id: '123456789-1234-5678-1234-123456789',
      uuid: '123456789-1234-5678-1234-123456789',
      type: 'currency',
      name: 'Penalty',
      scope: 'internal',
      settings: { currencies: ['USD'] },
      autofill_type: null,
      format: { decimals: 2, decimal_separator: ',', thousands_separator: '.' },
      select_values: null,
      is_mandatory: false,
      question: null,
      question_external: null,
      value: null,
      order: null,
    },
    outputFields: [
      { key: 'id', label: 'Dynamic Field UUID' },
      { key: 'uuid', label: 'Dynamic Field UUID' },
      { key: 'type', label: 'Dynamic Field Type' },
      { key: 'name', label: 'Dynamic Field Name' },
      { key: 'scope', label: 'Dynamic Field Scope' },
      { key: 'settings__currencies[]', label: 'Dynamic Field Settings' },
      { key: 'autofill_type', label: 'Dynamic Field Autofill Type' },
      {
        key: 'format__decimals',
        label: 'Dynamic Field Format Decimals',
        type: 'integer',
      },
      {
        key: 'format__decimal_separator',
        label: 'Dynamic Field Format Decimal Separator',
      },
      {
        key: 'format__thousands_separator',
        label: 'Dynamic Field Format Thousands Separator',
      },
      { key: 'select_values', label: 'Dynamic Field Select Values' },
      {
        key: 'is_mandatory',
        label: 'Is Dynamic Field Mandatory?',
        type: 'boolean',
      },
      { key: 'question', label: 'Dynamic Field Question' },
      {
        key: 'question_external',
        label: 'Dynamic Field Question for External Users',
      },
      { key: 'value', label: 'Dynamic Field Value' },
      { key: 'order', label: 'Dynamic Field Order', type: 'integer' },
    ],
  },
  display: {
    description: 'Finds a dynamic field of a document.',
    hidden: false,
    label: 'Find Dynamic Field',
  },
  key: 'find_dynamic_field',
  noun: 'Dynamic Field',
} satisfies Search;
