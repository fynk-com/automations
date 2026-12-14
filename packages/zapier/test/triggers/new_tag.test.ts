import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('triggers.new_tag', () => {
  setupNock();

  it('fetches first page and maps id from uuid', async () => {
    const payload = {
      data: [
        { uuid: 'tag_1', name: 'Warranty', color: '#615fff' },
        { uuid: 'tag_2', name: 'Urgent', color: '#ff0000' },
      ],
    };

    nock(API_BASE).get('/v1/api/tags').query({ page: 1 }).reply(200, payload);

    const bundle = { inputData: {}, meta: { page: 0 } };

    const results = await appTester(
      getPerform('triggers', 'new_tag'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({ id: 'tag_1', uuid: 'tag_1', name: 'Warranty', color: '#615fff' });
    expect(results[1]).toMatchObject({ id: 'tag_2', uuid: 'tag_2', name: 'Urgent', color: '#ff0000' });
    expect(nock.isDone()).toBe(true);
  });

  it('requests the correct page based on meta.page', async () => {
    nock(API_BASE).get('/v1/api/tags').query({ page: 4 }).reply(200, { data: [] });

    const bundle = { inputData: {}, meta: { page: 3 } };

    const results = await appTester(
      getPerform('triggers', 'new_tag'),
      bundle
    );

    expect(results).toEqual([]);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors', async () => {
    nock(API_BASE).get('/v1/api/tags').query({ page: 1 }).reply(500, { error: 'Internal Server Error' });

    const bundle = { inputData: {}, meta: { page: 0 } };

    await expect(
      appTester(getPerform('triggers', 'new_tag'), bundle)
    ).rejects.toThrow();
    expect(nock.isDone()).toBe(true);
  });

  it('returns an empty array when no tags exist', async () => {
    nock(API_BASE).get('/v1/api/tags').query({ page: 1 }).reply(200, { data: [] });

    const bundle = { inputData: {}, meta: { page: 0 } };

    const results = await appTester(
      getPerform('triggers', 'new_tag'),
      bundle
    );

    expect(results).toEqual([]);
    expect(nock.isDone()).toBe(true);
  });
});
