import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('searches.find_document_metadata_values', () => {
  setupNock();

  it('returns all metadata values and adds id field', async () => {
    const document = 'doc_123';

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
      inputData: { document },
    };

    const results = await appTester(
      getPerform('searches', 'find_document_metadata_values'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);

    // Ensure id field is added and equals uuid
    expect(results[0]).toMatchObject({ id: 'mv_1', uuid: 'mv_1' });
    expect(results[1]).toMatchObject({ id: 'mv_2', uuid: 'mv_2' });

    // Spot-check a couple nested fields
    expect(results[0].metadata.display_name).toBe('Created Date');
    expect(results[1].metadata.name).toBe('contract_value');

    expect(nock.isDone()).toBe(true);
  });

  it('returns an empty array when the document has no metadata values', async () => {
    const document = 'doc_empty';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/metadata-values`)
      .reply(200, { data: [] });

    const bundle = { inputData: { document } };

    const results = await appTester(
      getPerform('searches', 'find_document_metadata_values'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 404)', async () => {
    const document = 'doc_missing';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/metadata-values`)
      .reply(404, { error: 'Not found' });

    const bundle = { inputData: { document } };

    await expect(
      appTester(
        getPerform('searches', 'find_document_metadata_values'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required document id is missing', async () => {
    const bundle = { inputData: {} }; // missing "document"

    await expect(
      appTester(
        getPerform('searches', 'find_document_metadata_values'),
        bundle
      )
    ).rejects.toThrow();
  });
});
