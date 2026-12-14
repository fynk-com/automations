import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('triggers.new_document', () => {
  setupNock();

  it('fetches first page (meta.page=0) and maps id from uuid', async () => {
    const payload = {
      data: [
        {
          uuid: 'doc_1',
          name: 'Letter of Intent',
          document_type: 'contract',
          origin: 'template',
          stage: 'draft',
          locale: 'en-US',
          created_at: '2025-06-30T15:16:04Z',
          updated_at: '2025-06-30T15:16:05Z',
          archived_at: null,
          parties: [],
          links: { show: 'https://app.fynk.com/v1/api/documents/doc_1' }
        },
        {
          uuid: 'doc_2',
          name: 'MSA',
          document_type: 'contract',
          origin: 'template',
          stage: 'draft',
          locale: 'en-US',
          created_at: '2025-06-30T16:00:00Z',
          updated_at: '2025-06-30T16:00:01Z',
          archived_at: null,
          parties: [],
          links: { show: 'https://app.fynk.com/v1/api/documents/doc_2' }
        }
      ]
    };

    // meta.page=0 -> query page=1 (code does +1)
    nock(API_BASE)
      .get('/v1/api/documents')
      .query({ page: 1 })
      .reply(200, payload);

    const bundle = { inputData: {}, meta: { page: 0 } };

    const results = await appTester(
      getPerform('triggers', 'new_document'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({ id: 'doc_1', uuid: 'doc_1', name: 'Letter of Intent' });
    expect(results[1]).toMatchObject({ id: 'doc_2', uuid: 'doc_2', name: 'MSA' });
    expect(nock.isDone()).toBe(true);
  });

  it('requests the correct page based on meta.page', async () => {
    // meta.page=2 -> query page=3
    nock(API_BASE)
      .get('/v1/api/documents')
      .query({ page: 3 })
      .reply(200, { data: [] });

    const bundle = { inputData: {}, meta: { page: 2 } };
    const results = await appTester(
      getPerform('triggers', 'new_document'),
      bundle
    );

    expect(results).toEqual([]);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors', async () => {
    nock(API_BASE)
      .get('/v1/api/documents')
      .query({ page: 1 })
      .reply(500, { error: 'Server error' });

    const bundle = { inputData: {}, meta: { page: 0 } };

    await expect(
      appTester(getPerform('triggers', 'new_document'), bundle)
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when meta.page is missing', async () => {
    // No nock — this should throw before issuing a request
    const bundle = { inputData: {} }; // missing meta.page

    await expect(
      appTester(getPerform('triggers', 'new_document'), bundle)
    ).rejects.toThrow();
  });
});
