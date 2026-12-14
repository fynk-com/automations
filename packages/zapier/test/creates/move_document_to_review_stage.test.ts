import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('creates.move_document_to_review_stage', () => {
  setupNock();

  it('moves a document to review (happy path)', async () => {
    const document = 'doc_123';
    const now = new Date().toISOString();

    const apiResponse = {
      data: {
        uuid: document,
        name: 'Any Name',
        stage: 'review',
        origin: 'template',
        created_at: '2025-07-02T16:07:10Z',
        updated_at: now,
      },
    };

    // Zap sends an empty JSON body {} for this action
    nock(API_BASE)
      .post(`/v1/api/documents/${document}/stage-transitions/review`, (body) => {
        return body && Object.keys(body).length === 0;
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: { document },
    };

    const result = await appTester(
      getPerform('creates', 'move_document_to_review_stage'),
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: document,
      stage: 'review',
    });
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., invalid stage transition)', async () => {
    const document = 'doc_conflict';

    nock(API_BASE)
      .post(`/v1/api/documents/${document}/stage-transitions/review`)
      .reply(409, { error: 'Cannot move from current stage to review' });

    const bundle = {
      inputData: { document },
    };

    await expect(
      appTester(
        getPerform('creates', 'move_document_to_review_stage'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when document id is missing (developer mistake)', async () => {
    // No nock — we expect the action to try calling an invalid URL or throw before request.
    const bundle = {
      inputData: {}, // missing "document"
    };

    await expect(
      appTester(
        getPerform('creates', 'move_document_to_review_stage'),
        bundle
      )
    ).rejects.toThrow();
  });
});
