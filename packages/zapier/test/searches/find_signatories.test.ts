import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('searches.find_signatories', () => {
  setupNock();

  it('returns signatories and maps id from uuid (happy path)', async () => {
    const document = 'doc_123';
    const payload = {
      data: [
        {
          uuid: 'sig_1',
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@doe.com',
          mobile_phone: null,
          title: null,
          profile_photo_url: 'https://ui-avatars.com/api/?name=J+D',
          signing_order: 1,
          has_account_user: true,
          party_uuid: 'pty_1'
        },
        {
          uuid: 'sig_2',
          first_name: 'Anna',
          last_name: 'Meyer',
          email: 'anna@meyer.com',
          mobile_phone: '+43123456',
          title: 'Legal',
          profile_photo_url: 'https://ui-avatars.com/api/?name=A+M',
          signing_order: 2,
          has_account_user: false,
          party_uuid: 'pty_2'
        }
      ]
    };

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/signatories`)
      .reply(200, payload);

    const bundle = { inputData: { document } };

    const results = await appTester(
      getPerform('searches', 'find_signatories'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);

    // id should mirror uuid per your mapper
    expect(results[0]).toMatchObject({
      id: 'sig_1',
      uuid: 'sig_1',
      email: 'john@doe.com',
      signing_order: 1
    });
    expect(results[1]).toMatchObject({
      id: 'sig_2',
      uuid: 'sig_2',
      email: 'anna@meyer.com',
      signing_order: 2
    });

    expect(nock.isDone()).toBe(true);
  });

  it('returns empty array when the document has no signatories', async () => {
    const document = 'doc_empty';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/signatories`)
      .reply(200, { data: [] });

    const bundle = { inputData: { document } };

    const results = await appTester(
      getPerform('searches', 'find_signatories'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 404)', async () => {
    const document = 'doc_missing';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/signatories`)
      .reply(404, { error: 'Not found' });

    const bundle = { inputData: { document } };

    await expect(
      appTester(
        getPerform('searches', 'find_signatories'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required document id is missing', async () => {
    const bundle = { inputData: {} }; // missing "document"

    await expect(
      appTester(
        getPerform('searches', 'find_signatories'),
        bundle
      )
    ).rejects.toThrow();
  });
});
