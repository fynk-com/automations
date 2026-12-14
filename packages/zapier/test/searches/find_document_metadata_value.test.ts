import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('searches.find_document_metadata_value', () => {
  setupNock();

  it('returns only the metadata value with the requested metadata_name', async () => {
    const document = 'doc_123';
    const metadata_name = 'created_date';

    const payload = {
      data: [
        {
          uuid: 'mv_1',
          metadata: {
            uuid: 'md_1',
            type: 'system_autofilled',
            value_type: 'timestamp',
            name: 'created_date',
            display_name: 'Created Date',
            settings: null,
            select_values: null,
            always_exists: true,
            description: 'Created at timestamp',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'autofilled',
          value: '2025-07-01T07:53:17+00:00',
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: null,
          computed_value: null,
          is_attached: false,
          computed_at: null,
        },
        {
          uuid: 'mv_2',
          metadata: {
            uuid: 'md_2',
            type: 'system_computed',
            value_type: 'currency',
            name: 'contract_value',
            display_name: 'Contract Value',
            settings: null,
            select_values: null,
            always_exists: true,
            description: 'Value',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'computed',
          value: 1000,
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: 'computed',
          computed_value: 1000,
          is_attached: false,
          computed_at: '2025-07-04T04:40:31Z',
        },
      ],
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/metadata-values`)
      .reply(200, payload);

    const bundle = {
      inputData: { document, metadata_name },
    };

    const results = await appTester(
      getPerform('searches', 'find_document_metadata_value'),
      bundle
    );

    // The search returns an ARRAY
    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(1);

    // Your code adds `id: item.uuid` and spreads the item
    expect(results[0]).toMatchObject({
      id: 'mv_1',
      uuid: 'mv_1',
      metadata: { name: 'created_date', display_name: 'Created Date' },
      value: '2025-07-01T07:53:17+00:00',
    });

    expect(nock.isDone()).toBe(true);
  });

  it('returns an empty array when no metadata name matches', async () => {
    const document = 'doc_456';
    const metadata_name = 'non_existent';

    const payload = {
      data: [
        {
          uuid: 'mv_1',
          metadata: { name: 'created_date', display_name: 'Created Date' },
          value: '2025-07-01T07:53:17+00:00',
        },
      ],
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/metadata-values`)
      .reply(200, payload);

    const bundle = {
      inputData: { document, metadata_name },
    };

    const results = await appTester(
      getPerform('searches', 'find_document_metadata_value'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);

    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 404)', async () => {
    const document = 'doc_missing';
    const metadata_name = 'created_date';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/metadata-values`)
      .reply(404, { error: 'Not found' });

    const bundle = {
      inputData: { document, metadata_name },
    };

    await expect(
      appTester(
        getPerform('searches', 'find_document_metadata_value'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('does not match when metadata_name differs in case', async () => {
    const document = 'doc_789';
    const metadata_name = 'Created_Date'; // uppercase differs from API data

    const payload = {
      data: [
        {
          uuid: 'mv_1',
          metadata: { uuid: 'md_1', name: 'created_date', display_name: 'Created Date' },
          value: '2025-07-01T07:53:17+00:00',
        },
      ],
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/metadata-values`)
      .reply(200, payload);

    const bundle = {
      inputData: { document, metadata_name },
    };

    const results = await appTester(
      getPerform('searches', 'find_document_metadata_value'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required inputs are missing', async () => {
    // Missing both document and metadata_name
    const bundle = { inputData: {} };

    await expect(
      appTester(
        getPerform('searches', 'find_document_metadata_value'),
        bundle
      )
    ).rejects.toThrow();
  });
});
