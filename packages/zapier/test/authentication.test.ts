import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock } from './helpers/setup.js';
import authentication from '../src/authentication.js';

describe('authentication', () => {
  setupNock();

  it('validates a valid API token', async () => {
    nock(API_BASE)
      .get('/v1/api/me')
      .reply(200, { data: { name: 'Test Account', email: 'test@example.com' } });

    const bundle = { authData: { api_token: 'valid-token' } };

    const result = await appTester(authentication.test, bundle);

    expect(result).toMatchObject({ name: 'Test Account', email: 'test@example.com' });
    expect(nock.isDone()).toBe(true);
  });

  it('rejects an invalid API token', async () => {
    nock(API_BASE)
      .get('/v1/api/me')
      .reply(401, { message: 'Unauthenticated.' });

    const bundle = { authData: { api_token: 'invalid-token' } };

    await expect(
      appTester(authentication.test, bundle)
    ).rejects.toThrow();
    expect(nock.isDone()).toBe(true);
  });

  it('has the correct connectionLabel', () => {
    expect(authentication.connectionLabel).toBe(
      '{{bundle.inputData.account.name}}'
    );
  });
});
