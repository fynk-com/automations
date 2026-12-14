import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('searches.find_dynamic_field', () => {
  setupNock();

  it('returns only the dynamic field that matches by name', async () => {
    const document = 'doc_123';
    const dynamic_field = 'Penalty';

    const payload = {
      data: [
        {
          uuid: 'df_penalty',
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
          order: null
        },
        {
          uuid: 'df_other',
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
          value: null,
          order: null
        }
      ]
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/dynamic-fields`)
      .reply(200, payload);

    const bundle = {
      inputData: { document, dynamic_field }
    };

    const results = await appTester(
      getPerform('searches', 'find_dynamic_field'),
      bundle
    );

    // Action returns an ARRAY (possibly 0 or 1 items)
    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(1);

    // id should mirror uuid per the mapper
    expect(results[0]).toMatchObject({
      id: 'df_penalty',
      uuid: 'df_penalty',
      name: 'Penalty',
      type: 'currency',
      settings: { currencies: ['USD'] },
      format: { decimals: 2, decimal_separator: ',', thousands_separator: '.' }
    });

    expect(nock.isDone()).toBe(true);
  });

  it('returns an empty array when no dynamic field name matches', async () => {
    const document = 'doc_456';
    const dynamic_field = 'Nonexistent';

    const payload = {
      data: [
        { uuid: 'df_one', name: 'Some Field', type: 'text' },
        { uuid: 'df_two', name: 'Another Field', type: 'number' }
      ]
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/dynamic-fields`)
      .reply(200, payload);

    const bundle = {
      inputData: { document, dynamic_field }
    };

    const results = await appTester(
      getPerform('searches', 'find_dynamic_field'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 404)', async () => {
    const document = 'doc_missing';
    const dynamic_field = 'Penalty';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/dynamic-fields`)
      .reply(404, { error: 'Not found' });

    const bundle = {
      inputData: { document, dynamic_field }
    };

    await expect(
      appTester(
        getPerform('searches', 'find_dynamic_field'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required inputs are missing', async () => {
    const bundle = { inputData: {} }; // missing "document" and "dynamic_field"

    await expect(
      appTester(
        getPerform('searches', 'find_dynamic_field'),
        bundle
      )
    ).rejects.toThrow();
  });
});
