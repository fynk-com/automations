import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('searches.list_dynamic_fields', () => {
  setupNock();

  it('returns all dynamic fields and adds id field (happy path)', async () => {
    const document = 'doc_123';
    const payload = {
      data: [
        {
          uuid: 'df_1',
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
        },
        {
          uuid: 'df_2',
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
          order: 2
        }
      ]
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/dynamic-fields`)
      .reply(200, payload);

    const bundle = { inputData: { document } };

    const results = await appTester(
      getPerform('searches', 'list_dynamic_fields'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);

    // Mapper adds id: uuid
    expect(results[0]).toMatchObject({ id: 'df_1', uuid: 'df_1', name: 'intended subject' });
    expect(results[1]).toMatchObject({ id: 'df_2', uuid: 'df_2', type: 'currency' });

    // Spot-check nested structures preserved
    expect(results[1].settings).toEqual({ currencies: ['USD'] });
    expect(results[1].format).toEqual({ decimals: 2, decimal_separator: ',', thousands_separator: '.' });

    expect(nock.isDone()).toBe(true);
  });

  it('returns an empty array when the document has no dynamic fields', async () => {
    const document = 'doc_empty';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/dynamic-fields`)
      .reply(200, { data: [] });

    const bundle = { inputData: { document } };

    const results = await appTester(
      getPerform('searches', 'list_dynamic_fields'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 404)', async () => {
    const document = 'doc_missing';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/dynamic-fields`)
      .reply(404, { error: 'Not found' });

    const bundle = { inputData: { document } };

    await expect(
      appTester(
        getPerform('searches', 'list_dynamic_fields'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required document id is missing', async () => {
    const bundle = { inputData: {} }; // missing "document"

    await expect(
      appTester(
        getPerform('searches', 'list_dynamic_fields'),
        bundle
      )
    ).rejects.toThrow();
  });
});
