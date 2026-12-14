import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('searches.find_document_download_url', () => {
  setupNock();

  it('retrieves the latest PDF download URL (happy path)', async () => {
    const document = 'doc_123';
    const api_token = 'tok_abc123';
    const now = new Date().toISOString();

    const apiResponse = {
      data: {
        uuid: document,
        document_name: 'Letter of Intent',
        pdf_url:
          'https://s3.eu-central-1.amazonaws.com/fynk-production/accounts/acc/doc/rev/export.pdf',
        created_at: now,
      },
    };

    nock(API_BASE, {
      reqheaders: {
        accept: 'application/json',
      },
    })
      .get(`/v1/api/documents/${document}/revisions/latest/pdf`)
      .reply(200, apiResponse);

    const bundle = {
      authData: { api_token },
      inputData: { document },
    };

    const results = await appTester(
      getPerform('searches', 'find_document_download_url'),
      bundle
    );

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({
      uuid: document,
      document_name: 'Letter of Intent',
      pdf_url: expect.stringContaining('https://'),
    });

    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., document not found)', async () => {
    const document = 'doc_missing';
    const api_token = 'tok_err';

    nock(API_BASE)
      .get(`/v1/api/documents/${document}/revisions/latest/pdf`)
      .reply(404, { error: 'Not found' });

    const bundle = {
      authData: { api_token },
      inputData: { document },
    };

    await expect(
      appTester(
        getPerform('searches', 'find_document_download_url'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required document id is missing', async () => {
    const bundle = {
      authData: { api_token: 'tok_any' },
      inputData: {}, // missing document
    };

    await expect(
      appTester(
        getPerform('searches', 'find_document_download_url'),
        bundle
      )
    ).rejects.toThrow();
  });
});
