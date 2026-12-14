import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('triggers.new_team', () => {
  setupNock();

  it('fetches first page and maps id from uuid', async () => {
    const payload = {
      data: [
        { uuid: 'team_1', name: 'HR', created_at: '2025-01-01T00:00:00Z', updated_at: '2025-01-01T00:00:00Z' },
        { uuid: 'team_2', name: 'Legal', created_at: '2025-02-01T00:00:00Z', updated_at: '2025-02-01T00:00:00Z' },
      ],
    };

    nock(API_BASE).get('/v1/api/teams').query({ page: 1 }).reply(200, payload);

    const bundle = { inputData: {}, meta: { page: 0 } };

    const results = await appTester(
      getPerform('triggers', 'new_team'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({ id: 'team_1', uuid: 'team_1', name: 'HR' });
    expect(results[1]).toMatchObject({ id: 'team_2', uuid: 'team_2', name: 'Legal' });
    expect(nock.isDone()).toBe(true);
  });

  it('requests the correct page based on meta.page', async () => {
    nock(API_BASE).get('/v1/api/teams').query({ page: 4 }).reply(200, { data: [] });

    const bundle = { inputData: {}, meta: { page: 3 } };

    const results = await appTester(
      getPerform('triggers', 'new_team'),
      bundle
    );

    expect(results).toEqual([]);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors', async () => {
    nock(API_BASE).get('/v1/api/teams').query({ page: 1 }).reply(500, { error: 'Internal Server Error' });

    const bundle = { inputData: {}, meta: { page: 0 } };

    await expect(
      appTester(getPerform('triggers', 'new_team'), bundle)
    ).rejects.toThrow();
    expect(nock.isDone()).toBe(true);
  });

  it('returns an empty array when no teams exist', async () => {
    nock(API_BASE).get('/v1/api/teams').query({ page: 1 }).reply(200, { data: [] });

    const bundle = { inputData: {}, meta: { page: 0 } };

    const results = await appTester(
      getPerform('triggers', 'new_team'),
      bundle
    );

    expect(results).toEqual([]);
    expect(nock.isDone()).toBe(true);
  });
});
