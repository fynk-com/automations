const { nock, App, appTester, API_BASE, setupNock } = require('../helpers/setup');

describe('creates.move_document_to_signing_stage', () => {
  setupNock();

  it('moves a document to signing with minimal required fields', async () => {
    const document = 'doc_123';
    const apiResponse = {
      data: {
        uuid: document,
        name: 'Test Template',
        stage: 'signing',
        signature_type: 'ses',
        sequential_signing: true,
        origin: 'template',
        created_at: '2025-07-02T16:07:10Z',
        updated_at: '2025-07-02T16:21:45Z'
      }
    };

    // Only assert what's required: the endpoint and sequential_signing flag.
    nock(API_BASE)
      .post(`/v1/api/documents/${document}/stage-transitions/signing`, (body) => {
        return body && body.sequential_signing === true;
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: {
        document,
        sequential_signing: true
        // signature_type and message are optional and omitted here
      }
    };

    const result = await appTester(
      App.creates['move_document_to_signing_stage'].operation.perform,
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: document,
      stage: 'signing',
      sequential_signing: true
    });

    expect(nock.isDone()).toBe(true);
  });

  it('passes optional signature_type and message', async () => {
    const document = 'doc_opt';
    const payload = {
      sequential_signing: true,
      signature_type: 'qes',
      message: 'Please sign ASAP.'
    };

    const apiResponse = {
      data: {
        uuid: document,
        name: 'Test Template',
        stage: 'signing',
        signature_type: 'qes',
        sequential_signing: true,
        origin: 'template'
      }
    };

    nock(API_BASE)
      .post(`/v1/api/documents/${document}/stage-transitions/signing`, (body) => {
        return (
          body &&
          body.sequential_signing === payload.sequential_signing &&
          body.signature_type === payload.signature_type &&
          body.message === payload.message
        );
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: { document, ...payload }
    };

    const result = await appTester(
      App.creates['move_document_to_signing_stage'].operation.perform,
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: document,
      stage: 'signing',
      signature_type: 'qes',
      sequential_signing: true
    });

    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., qes requires sequential_signing=true)', async () => {
    const document = 'doc_err';

    nock(API_BASE)
      .post(`/v1/api/documents/${document}/stage-transitions/signing`)
      .reply(422, { error: 'Must use sequential signing for QES' });

    const bundle = {
      inputData: {
        document,
        signature_type: 'qes',
        sequential_signing: false, // invalid for qes
        message: 'hello'
      }
    };

    await expect(
      appTester(
        App.creates['move_document_to_signing_stage'].operation.perform,
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });
});
