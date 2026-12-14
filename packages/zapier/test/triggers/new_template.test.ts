import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('triggers.new_template', () => {
  setupNock();

  it('fetches first page (meta.page=0) and maps id from uuid', async () => {
    const payload = {
      data: [
        {
          uuid: 'tpl_1',
          name: 'Letter of Intent',
          locale: 'en-US',
          published: true,
          document_type: 'contract',
          signature_type: null,
          sequential_signing: false,
          created_at: '2025-06-30T14:18:42Z',
          updated_at: '2025-06-30T14:28:11Z',
          archived_at: null,
          parties: [],
          links: { show: 'https://app.fynk.com/v1/api/templates/tpl_1' },
        },
        {
          uuid: 'tpl_2',
          name: 'MSA',
          locale: 'en-US',
          published: false,
          document_type: 'contract',
          signature_type: null,
          sequential_signing: false,
          created_at: '2025-07-01T10:00:00Z',
          updated_at: '2025-07-01T10:00:01Z',
          archived_at: null,
          parties: [],
          links: { show: 'https://app.fynk.com/v1/api/templates/tpl_2' },
        },
      ],
    };

    // meta.page=0 -> query page=1 (your code does +1)
    nock(API_BASE).get('/v1/api/templates').query({ page: 1 }).reply(200, payload);

    const bundle = { inputData: {}, meta: { page: 0 } };

    const results = await appTester(
      getPerform('triggers', 'new_template'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({ id: 'tpl_1', uuid: 'tpl_1', name: 'Letter of Intent' });
    expect(results[1]).toMatchObject({ id: 'tpl_2', uuid: 'tpl_2', name: 'MSA' });
    expect(nock.isDone()).toBe(true);
  });

  it('requests the correct page based on meta.page', async () => {
    // meta.page=3 -> query page=4
    nock(API_BASE).get('/v1/api/templates').query({ page: 4 }).reply(200, { data: [] });

    const bundle = { inputData: {}, meta: { page: 3 } };

    const results = await appTester(
      getPerform('triggers', 'new_template'),
      bundle
    );

    expect(results).toEqual([]);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 500)', async () => {
    nock(API_BASE).get('/v1/api/templates').query({ page: 1 }).reply(500, { error: 'Server error' });

    const bundle = { inputData: {}, meta: { page: 0 } };

    await expect(
      appTester(getPerform('triggers', 'new_template'), bundle)
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when meta.page is missing', async () => {
    const bundle = { inputData: {} }; // no meta.page

    await expect(
      appTester(getPerform('triggers', 'new_template'), bundle)
    ).rejects.toThrow();
  });
});
