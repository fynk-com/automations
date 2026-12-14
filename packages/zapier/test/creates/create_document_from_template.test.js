const { nock, App, appTester, API_BASE, setupNock } = require('../helpers/setup');

describe('creates.create_document_from_template', () => {
  setupNock();

  it('creates a document from template (minimal input)', async () => {
    const templateUuid = 'tpl_12345';
    const now = new Date().toISOString();

    // perform now fetches the template first
    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: {
          uuid: templateUuid,
          parties: [],
          dynamic_fields: [],
        }
      });

    const responseDoc = {
      uuid: 'doc_abc123',
      name: 'Letter of intent',
      document_type: 'contract',
      signature_type: null,
      sequential_signing: false,
      origin: 'template',
      stage: 'draft',
      locale: 'en-US',
      created_at: now,
      updated_at: now,
      parties: [],
      teams: [],
      signatories: [],
      dynamic_fields: [],
      metadata_values: [],
      tags: []
    };

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template', (body) => {
        return body && body.template_uuid === templateUuid;
      })
      .reply(200, { data: responseDoc });

    const bundle = {
      inputData: {
        template_uuid: templateUuid
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: responseDoc.uuid,
      origin: 'template',
      stage: 'draft'
    });

    expect(nock.isDone()).toBe(true);
  });

  it('passes through a custom name when provided', async () => {
    const templateUuid = 'tpl_67890';
    const customName = 'My Custom Doc';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: { uuid: templateUuid, parties: [], dynamic_fields: [] }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template', (body) => {
        return body &&
          body.template_uuid === templateUuid &&
          body.name === customName;
      })
      .reply(200, {
        data: {
          uuid: 'doc_named_1',
          name: customName,
          origin: 'template',
          stage: 'draft',
          parties: [],
          dynamic_fields: [],
        }
      });

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        name: customName
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: 'doc_named_1',
      name: customName,
      origin: 'template',
      stage: 'draft'
    });

    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors on create', async () => {
    const templateUuid = 'tpl_bad';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: { uuid: templateUuid, parties: [], dynamic_fields: [] }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(400, { error: 'Invalid template UUID' });

    const bundle = {
      inputData: {
        template_uuid: templateUuid
      }
    };

    await expect(
      appTester(
        App.creates['create_document_from_template'].operation.perform,
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('maps template party UUIDs to document party UUIDs for updates', async () => {
    const templateUuid = 'tpl_with_parties';
    const templatePartyUuid = 'tpl-party-1';
    const docPartyUuid = 'doc-party-1';
    const docUuid = 'doc_with_parties';

    // Template has party with template UUID
    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: {
          uuid: templateUuid,
          parties: [{ uuid: templatePartyUuid, reference: 'Employer' }],
          dynamic_fields: [],
        }
      });

    // Document created with different party UUID but same reference
    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Doc with parties',
          origin: 'template',
          stage: 'draft',
          parties: [{ uuid: docPartyUuid, reference: 'Employer' }],
          dynamic_fields: [],
        }
      });

    // PUT uses the DOCUMENT party UUID, not the template one
    nock(API_BASE)
      .put(`/v1/api/documents/${docUuid}/parties/${docPartyUuid}`, (body) => {
        return body &&
          body.entity_type === 'business' &&
          body.entity_name === 'ACME Corp';
      })
      .reply(200, {
        data: {
          uuid: docPartyUuid,
          reference: 'Employer',
          entity_type: 'business',
          entity_name: 'ACME Corp',
        }
      });

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        // Input keys use TEMPLATE party UUID (from dynamic inputFields)
        [`party__${templatePartyUuid}__entity_type`]: 'business',
        [`party__${templatePartyUuid}__entity_name`]: 'ACME Corp',
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result.uuid).toBe(docUuid);
    expect(nock.isDone()).toBe(true);
  });

  it('maps template dynamic field UUIDs to document field UUIDs for updates', async () => {
    const templateUuid = 'tpl_with_fields';
    const templateFieldUuid = 'tpl-field-1';
    const docFieldUuid = 'doc-field-1';
    const docUuid = 'doc_with_fields';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: {
          uuid: templateUuid,
          parties: [],
          dynamic_fields: [{ uuid: templateFieldUuid, name: 'Subject', type: 'text' }],
        }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Doc with fields',
          origin: 'template',
          stage: 'draft',
          parties: [],
          dynamic_fields: [{ uuid: docFieldUuid, name: 'Subject', type: 'text', value: null }],
        }
      });

    // PUT uses the DOCUMENT field UUID
    nock(API_BASE)
      .put(`/v1/api/documents/${docUuid}/dynamic-fields/${docFieldUuid}`, (body) => {
        return body && body.value === 'Contract for services';
      })
      .reply(200, {
        data: {
          uuid: docFieldUuid,
          name: 'Subject',
          type: 'text',
          value: 'Contract for services',
        }
      });

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        // Input key uses TEMPLATE field UUID
        [`dynfield__${templateFieldUuid}`]: 'Contract for services',
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result.uuid).toBe(docUuid);
    expect(nock.isDone()).toBe(true);
  });

  it('skips empty party and dynamic field values', async () => {
    const templateUuid = 'tpl_skip_empty';
    const docUuid = 'doc_skip_empty';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: { uuid: templateUuid, parties: [], dynamic_fields: [] }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Doc',
          origin: 'template',
          stage: 'draft',
          parties: [],
          dynamic_fields: [],
        }
      });

    // No PUT mocks — if any PUT is made, nock will fail

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        'party__some-uuid__entity_name': '',
        'dynfield__some-field': '',
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result.uuid).toBe(docUuid);
    expect(nock.isDone()).toBe(true);
  });

  it('creates a signatory when signatory email is provided', async () => {
    const templateUuid = 'tpl_with_sig';
    const tplPartyUuid = 'tpl-party-sig';
    const docPartyUuid = 'doc-party-sig';
    const docUuid = 'doc_with_sig';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: {
          uuid: templateUuid,
          parties: [{ uuid: tplPartyUuid, reference: 'Client' }],
          dynamic_fields: [],
        }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Doc with signatory',
          origin: 'template',
          stage: 'draft',
          parties: [{ uuid: docPartyUuid, reference: 'Client' }],
          dynamic_fields: [],
        }
      });

    nock(API_BASE)
      .post(`/v1/api/documents/${docUuid}/signatories`, (body) => {
        return body &&
          body.party_uuid === docPartyUuid &&
          body.email === 'jane@example.com' &&
          body.first_name === 'Jane' &&
          body.last_name === 'Doe';
      })
      .reply(200, {
        data: {
          uuid: 'sig-1',
          email: 'jane@example.com',
          first_name: 'Jane',
          last_name: 'Doe',
          party_uuid: docPartyUuid,
        }
      });

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        [`party__${tplPartyUuid}__signatory_1__email`]: 'jane@example.com',
        [`party__${tplPartyUuid}__signatory_1__first_name`]: 'Jane',
        [`party__${tplPartyUuid}__signatory_1__last_name`]: 'Doe',
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result.uuid).toBe(docUuid);
    expect(nock.isDone()).toBe(true);
  });

  it('skips signatory creation when no signatory email is provided', async () => {
    const templateUuid = 'tpl_no_sig';
    const docUuid = 'doc_no_sig';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: {
          uuid: templateUuid,
          parties: [{ uuid: 'tpl-p1', reference: 'Vendor' }],
          dynamic_fields: [],
        }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Doc no sig',
          origin: 'template',
          stage: 'draft',
          parties: [{ uuid: 'doc-p1', reference: 'Vendor' }],
          dynamic_fields: [],
        }
      });

    // No signatory POST mock — nock will fail if one is made

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        'party__tpl-p1__signatory_1__first_name': 'John',
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result.uuid).toBe(docUuid);
    expect(nock.isDone()).toBe(true);
  });

  it('moves document to signing stage when move_to_signing is true', async () => {
    const templateUuid = 'tpl_signing';
    const tplPartyUuid = 'tpl-party-signing';
    const docPartyUuid = 'doc-party-signing';
    const docUuid = 'doc_signing';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: {
          uuid: templateUuid,
          parties: [{ uuid: tplPartyUuid, reference: 'Signer' }],
          dynamic_fields: [],
        }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Doc for signing',
          origin: 'template',
          stage: 'draft',
          parties: [{ uuid: docPartyUuid, reference: 'Signer' }],
          dynamic_fields: [],
        }
      });

    nock(API_BASE)
      .post(`/v1/api/documents/${docUuid}/signatories`, (body) => {
        return body &&
          body.party_uuid === docPartyUuid &&
          body.email === 'signer@example.com';
      })
      .reply(200, {
        data: {
          uuid: 'sig-1',
          email: 'signer@example.com',
          party_uuid: docPartyUuid,
        }
      });

    nock(API_BASE)
      .post(`/v1/api/documents/${docUuid}/stage-transitions/signing`, (body) => {
        return body &&
          body.signature_type === 'ses' &&
          body.sequential_signing === false &&
          body.message === 'Please sign this document';
      })
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Doc for signing',
          origin: 'template',
          stage: 'signing',
          signature_type: 'ses',
          sequential_signing: false,
          parties: [{ uuid: docPartyUuid, reference: 'Signer' }],
          dynamic_fields: [],
          signatories: [{ uuid: 'sig-1', email: 'signer@example.com' }],
          metadata_values: [],
        }
      });

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        [`party__${tplPartyUuid}__signatory_1__email`]: 'signer@example.com',
        move_to_signing: true,
        signature_type: 'ses',
        sequential_signing: false,
        signing_message: 'Please sign this document',
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result.stage).toBe('signing');
    expect(result.signature_type).toBe('ses');
    expect(nock.isDone()).toBe(true);
  });

  it('creates a document and updates both parties and dynamic fields', async () => {
    const templateUuid = 'tpl_mixed';
    const docUuid = 'doc_mixed';
    const tplPartyUuid = 'tpl-party-mixed';
    const docPartyUuid = 'doc-party-mixed';
    const tplFieldUuid = 'tpl-field-mixed';
    const docFieldUuid = 'doc-field-mixed';

    nock(API_BASE)
      .get(`/v1/api/templates/${templateUuid}`)
      .reply(200, {
        data: {
          uuid: templateUuid,
          parties: [{ uuid: tplPartyUuid, reference: 'Client' }],
          dynamic_fields: [{ uuid: tplFieldUuid, name: 'Notes', type: 'text' }],
        }
      });

    nock(API_BASE)
      .post('/v1/api/documents/create-from-template')
      .reply(200, {
        data: {
          uuid: docUuid,
          name: 'Mixed doc',
          origin: 'template',
          stage: 'draft',
          parties: [{ uuid: docPartyUuid, reference: 'Client' }],
          dynamic_fields: [{ uuid: docFieldUuid, name: 'Notes', type: 'text' }],
        }
      });

    nock(API_BASE)
      .put(`/v1/api/documents/${docUuid}/parties/${docPartyUuid}`)
      .reply(200, { data: { uuid: docPartyUuid, entity_name: 'Test Inc' } });

    nock(API_BASE)
      .put(`/v1/api/documents/${docUuid}/dynamic-fields/${docFieldUuid}`)
      .reply(200, { data: { uuid: docFieldUuid, value: 'hello' } });

    const bundle = {
      inputData: {
        template_uuid: templateUuid,
        [`party__${tplPartyUuid}__entity_name`]: 'Test Inc',
        [`dynfield__${tplFieldUuid}`]: 'hello',
      }
    };

    const result = await appTester(
      App.creates['create_document_from_template'].operation.perform,
      bundle
    );

    expect(result.uuid).toBe(docUuid);
    expect(nock.isDone()).toBe(true);
  });
});
