import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('creates.add_signatory_to_document', () => {
  setupNock();

  it('adds a minimal signatory (required fields only)', async () => {
    const document = 'doc_123';
    const party_uuid = 'pty_456';
    const email = 'signer@example.com';

    const apiResponse = {
      data: {
        uuid: 'sig_789',
        first_name: null,
        last_name: null,
        email,
        mobile_phone: null,
        title: null,
        profile_photo_url:
          'https://ui-avatars.com/api/?name=SE&color=075985&background=DBF2FC',
        party_uuid,
        signing_order: 1,
        has_account_user: false
      }
    };

    // Mock the API call
    nock(API_BASE)
      .post(`/v1/api/documents/${document}/signatories`, (body) => {
        return (
          body &&
          body.party_uuid === party_uuid &&
          body.email === email &&
          body.first_name === undefined && // not sent
          body.last_name === undefined &&  // not sent
          body.mobile_phone === undefined && // not sent
          body.title === undefined // not sent
        );
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: {
        document,
        party_uuid,
        email
      }
    };

    const result = await appTester(
      getPerform('creates', 'add_signatory_to_document'),
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject(apiResponse.data);
    expect(nock.isDone()).toBe(true);
  });

  it('adds a signatory with all optional fields', async () => {
    const document = 'doc_abc';
    const party_uuid = 'pty_def';
    const payload = {
      email: 'anna@example.com',
      first_name: 'Anna',
      last_name: 'Meyer',
      mobile_phone: '+431234567',
      title: 'Head of Legal'
    };

    const apiResponse = {
      data: {
        uuid: 'sig_full',
        party_uuid,
        signing_order: 2,
        has_account_user: true,
        profile_photo_url:
          'https://ui-avatars.com/api/?name=AM&color=075985&background=DBF2FC',
        ...payload
      }
    };

    nock(API_BASE)
      .post(`/v1/api/documents/${document}/signatories`, (body) => {
        return (
          body &&
          body.party_uuid === party_uuid &&
          body.email === payload.email &&
          body.first_name === payload.first_name &&
          body.last_name === payload.last_name &&
          body.mobile_phone === payload.mobile_phone &&
          body.title === payload.title
        );
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: {
        document,
        party_uuid,
        ...payload
      }
    };

    const result = await appTester(
      getPerform('creates', 'add_signatory_to_document'),
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject(apiResponse.data);
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., 422)', async () => {
    const document = 'doc_err';
    const party_uuid = 'pty_err';
    const email = 'duplicate@example.com';

    nock(API_BASE)
      .post(`/v1/api/documents/${document}/signatories`)
      .reply(422, { error: 'Email already exists for this party' });

    const bundle = {
      inputData: { document, party_uuid, email }
    };

    await expect(
      appTester(
        getPerform('creates', 'add_signatory_to_document'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });
});
