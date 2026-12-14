import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('searches.find_document_parties', () => {
  setupNock();

  it('returns parties with id mapped from uuid (happy path)', async () => {
    const document = 'doc_123';
    const payload = {
      data: [
        {
          uuid: 'pty_1',
          reference: 'Employer',
          entity_type: 'business',
          entity_name: 'Acme GmbH',
          address: 'Hauptstraße 1, 1010 Wien',
          scope: 'internal',
          is_internal_party: false,
          is_ready_for_signing: false,
          ready_for_signing_at: null,
          created_at: '2025-07-18T08:57:53Z',
          updated_at: '2025-07-18T08:57:53Z',
          signatories: []
        },
        {
          uuid: 'pty_2',
          reference: 'Employee',
          entity_type: 'person',
          entity_name: 'Jane Doe',
          address: null,
          scope: 'internal_and_external',
          is_internal_party: false,
          is_ready_for_signing: true,
          ready_for_signing_at: '2025-07-20T10:00:00Z',
          created_at: '2025-07-18T08:57:53Z',
          updated_at: '2025-07-20T10:00:01Z',
          signatories: []
        }
      ]
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/parties`)
      .reply(200, payload);

    const bundle = { inputData: { document } };

    const results = await appTester(
      getPerform('searches', 'find_document_parties'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);

    // id should equal uuid (your mapper adds id: item.uuid)
    expect(results[0]).toMatchObject({ id: 'pty_1', uuid: 'pty_1', reference: 'Employer' });
    expect(results[1]).toMatchObject({ id: 'pty_2', uuid: 'pty_2', reference: 'Employee' });

    expect(nock.isDone()).toBe(true);
  });

  it('returns an empty array when document has no parties', async () => {
    const document = 'doc_empty';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/parties`)
      .reply(200, { data: [] });

    const bundle = { inputData: { document } };

    const results = await appTester(
      getPerform('searches', 'find_document_parties'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 404 Not Found)', async () => {
    const document = 'doc_missing';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/parties`)
      .reply(404, { error: 'Not found' });

    const bundle = { inputData: { document } };

    await expect(
      appTester(
        getPerform('searches', 'find_document_parties'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required document id is missing', async () => {
    const bundle = { inputData: {} }; // missing "document"

    await expect(
      appTester(
        getPerform('searches', 'find_document_parties'),
        bundle
      )
    ).rejects.toThrow();
  });
});
