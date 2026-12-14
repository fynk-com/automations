import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('creates.update_party_of_document', () => {
  setupNock();

  it('updates a single attribute (minimal payload)', async () => {
    const document = 'doc_123';
    const party = 'pty_456';
    const reference = 'Updated Ref';

    const apiResponse = {
      data: {
        uuid: party,
        reference,
        entity_type: 'business',
        entity_name: 'Business Inc.',
        address: 'Business Street 123/4',
        scope: 'internal',
        is_internal_party: false,
        is_ready_for_signing: false,
        ready_for_signing_at: null,
        created_at: '2025-07-24T12:54:30Z',
        updated_at: '2025-07-24T12:56:16Z',
        signatories: []
      }
    };

    nock(API_BASE)
      .put(`/v1/api/documents/${document}/parties/${party}`, (body) => {
        // Minimal update should only include the field we send
        return body &&
          body.reference === reference &&
          !('entity_type' in body) &&
          !('entity_name' in body) &&
          !('address' in body) &&
          !('scope' in body);
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: { document, party, reference }
    };

    const result = await appTester(
      getPerform('creates', 'update_party_of_document'),
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: party,
      reference
    });
    expect(nock.isDone()).toBe(true);
  });

  it('updates all editable attributes', async () => {
    const document = 'doc_full';
    const party = 'pty_full';
    const payload = {
      reference: 'Employer',
      entity_type: 'business',
      entity_name: 'Acme GmbH',
      address: 'Hauptstraße 1, 1010 Wien',
      scope: 'internal_and_external'
    };

    const apiResponse = {
      data: {
        uuid: party,
        ...payload,
        is_internal_party: false,
        is_ready_for_signing: true,
        ready_for_signing_at: '2025-07-24T13:00:00Z',
        created_at: '2025-07-24T12:54:30Z',
        updated_at: '2025-07-24T13:00:01Z',
        signatories: []
      }
    };

    nock(API_BASE)
      .put(`/v1/api/documents/${document}/parties/${party}`, (body) => {
        return (
          body &&
          body.reference === payload.reference &&
          body.entity_type === payload.entity_type &&
          body.entity_name === payload.entity_name &&
          body.address === payload.address &&
          body.scope === payload.scope
        );
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: { document, party, ...payload }
    };

    const result = await appTester(
      getPerform('creates', 'update_party_of_document'),
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: party,
      reference: payload.reference,
      entity_type: payload.entity_type,
      entity_name: payload.entity_name,
      address: payload.address,
      scope: payload.scope
    });
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors (e.g., invalid entity_type)', async () => {
    const document = 'doc_err';
    const party = 'pty_err';

    nock(API_BASE)
      .put(`/v1/api/documents/${document}/parties/${party}`)
      .reply(422, { error: 'Invalid entity_type' });

    const bundle = {
      inputData: { document, party, entity_type: 'invalid' }
    };

    await expect(
      appTester(
        getPerform('creates', 'update_party_of_document'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required identifiers are missing', async () => {
    const bundle = { inputData: { reference: 'Something' } }; // no document or party

    await expect(
      appTester(
        getPerform('creates', 'update_party_of_document'),
        bundle
      )
    ).rejects.toThrow();
  });
});
