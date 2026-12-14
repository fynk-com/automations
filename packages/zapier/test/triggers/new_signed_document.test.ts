import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('triggers.new_signed_document', () => {
  setupNock();

  it('fetches first page (meta.page=0) with filter[stages]=signed and maps id from uuid', async () => {
    const TOKEN = 'TEST_TOKEN';
    const payload = {
      data: [
        {
          uuid: 'doc_1',
          name: 'Signed Agreement',
          document_type: 'contract',
          origin: 'template',
          stage: 'signed',
          locale: 'en-US',
          created_at: '2025-07-03T05:21:43Z',
          updated_at: '2025-07-03T10:24:38Z',
          archived_at: null,
          parties: [],
          links: { show: 'https://app.fynk.com/v1/api/documents/doc_1' }
        },
        {
          uuid: 'doc_2',
          name: 'SOW #1',
          document_type: 'contract',
          origin: 'template',
          stage: 'signed',
          locale: 'en-US',
          created_at: '2025-07-04T09:00:00Z',
          updated_at: '2025-07-04T09:00:01Z',
          archived_at: null,
          parties: [],
          links: { show: 'https://app.fynk.com/v1/api/documents/doc_2' }
        }
      ]
    };

    // meta.page=0 -> page=1
    nock(API_BASE)
      .get('/v1/api/documents')
      .query({
        'filter[stages]': 'signed',
        page: 1
      })
      .reply(200, payload);

    const bundle = {
      authData: { api_token: TOKEN },
      inputData: {},
      meta: { page: 0 }
    };

    const results = await appTester(
      getPerform('triggers', 'new_signed_document'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);

    // mapper adds id: uuid
    expect(results[0]).toMatchObject({ id: 'doc_1', uuid: 'doc_1', stage: 'signed' });
    expect(results[1]).toMatchObject({ id: 'doc_2', uuid: 'doc_2', stage: 'signed' });

    expect(nock.isDone()).toBe(true);
  });

  it('requests the correct page based on meta.page', async () => {
    const TOKEN = 'TEST_TOKEN';

    // meta.page=2 -> page=3
    nock(API_BASE)
      .get('/v1/api/documents')
      .query({
        'filter[stages]': 'signed',
        page: 3
      })
      .reply(200, { data: [] });

    const bundle = {
      authData: { api_token: TOKEN },
      inputData: {},
      meta: { page: 2 }
    };

    const results = await appTester(
      getPerform('triggers', 'new_signed_document'),
      bundle
    );

    expect(results).toEqual([]);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 500)', async () => {
    const TOKEN = 'TEST_TOKEN';

    nock(API_BASE)
      .get('/v1/api/documents')
      .query({
        'filter[stages]': 'signed',
        page: 1
      })
      .reply(500, { error: 'Server error' });

    const bundle = {
      authData: { api_token: TOKEN },
      inputData: {},
      meta: { page: 0 }
    };

    await expect(
      appTester(getPerform('triggers', 'new_signed_document'), bundle)
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('rejects when api token is missing (401 from API)', async () => {
    // Allow any query to simplify matching regardless of how undefined gets serialized
    nock(API_BASE)
      .get('/v1/api/documents')
      .query(true)
      .reply(401, { error: 'Unauthorized' });

    const bundle = {
      // authData missing on purpose
      inputData: {},
      meta: { page: 0 }
    };

    await expect(
      appTester(getPerform('triggers', 'new_signed_document'), bundle)
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when meta.page is missing', async () => {
    // No nock—this should throw before issuing a request
    const bundle = {
      authData: { api_token: 'TEST_TOKEN' },
      inputData: {}
      // meta missing
    };

    await expect(
      appTester(getPerform('triggers', 'new_signed_document'), bundle)
    ).rejects.toThrow();
  });
});
