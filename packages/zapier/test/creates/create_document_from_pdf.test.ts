import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('creates.create_document_from_pdf', () => {
  const STORAGE_BASE = 'https://storage.example.com';
  const FILES_BASE = 'https://files.example.com';

  setupNock();

  it('should download, upload, and create a document from PDF', async () => {
    const API_TOKEN = 'test_token_123';
    const FILE_URL = `${FILES_BASE}/docs/test.pdf`;
    const PRESIGNED_UPLOAD_PATH = '/upload';
    const FILE_UPLOAD_UUID = 'fup_abc123';
    const DOC_UUID = 'doc_xyz789';
    const now = new Date().toISOString();

    // 1) Mock the file download (no auth headers expected)
    const pdfBytes = Buffer.from('%PDF-1.4\n%...mock...\n', 'utf8');
    nock(FILES_BASE)
      .get('/docs/test.pdf')
      .reply(200, pdfBytes, { 'Content-Type': 'application/pdf' });

    // 2) Mock presigned URL creation
    nock(API_BASE)
      .post('/v1/api/file-uploads/document-pdf')
      .reply(200, {
        data: {
          url: `${STORAGE_BASE}${PRESIGNED_UPLOAD_PATH}`,
          uuid: FILE_UPLOAD_UUID,
          headers: { 'Content-Type': 'application/pdf' },
        },
      });

    // 3) Mock the S3 PUT (no auth headers expected)
    nock(STORAGE_BASE)
      .put(PRESIGNED_UPLOAD_PATH)
      .reply(200);

    // 4) Mock document creation
    nock(API_BASE)
      .post('/v1/api/documents/create-from-pdf', (body) => {
        return (
          body &&
          body.file_upload_uuid === FILE_UPLOAD_UUID &&
          body.file_name === 'NDA.pdf' &&
          body.name === 'Uploaded NDA' &&
          body.initial_stage === 'draft'
        );
      })
      .reply(200, {
        data: {
          uuid: DOC_UUID,
          name: 'Uploaded NDA',
          stage: 'draft',
          origin: 'pdf',
          created_at: now,
          updated_at: now,
        },
      });

    const bundle = {
      authData: { api_token: API_TOKEN },
      inputData: {
        file: FILE_URL,
        file_name: 'NDA.pdf',
        name: 'Uploaded NDA',
        initial_stage: 'draft',
      },
    };

    const result = await appTester(
      getPerform('creates', 'create_document_from_pdf'),
      bundle
    );

    expect(result).toMatchObject({
      uuid: DOC_UUID,
      name: 'Uploaded NDA',
      stage: 'draft',
      origin: 'pdf',
    });

    expect(nock.isDone()).toBe(true);
  });

  it('should pass new optional fields (template, team, tags, owners, ai) to API', async () => {
    const API_TOKEN = 'test_token_789';
    const FILE_URL = `${FILES_BASE}/docs/full.pdf`;
    const FILE_UPLOAD_UUID = 'fup_full123';
    const DOC_UUID = 'doc_full789';
    const now = new Date().toISOString();

    const pdfBytes = Buffer.from('%PDF-1.4\n%mock\n', 'utf8');
    nock(FILES_BASE)
      .get('/docs/full.pdf')
      .reply(200, pdfBytes, { 'Content-Type': 'application/pdf' });

    nock(API_BASE)
      .post('/v1/api/file-uploads/document-pdf')
      .reply(200, {
        data: {
          url: `${STORAGE_BASE}/upload-full`,
          uuid: FILE_UPLOAD_UUID,
          headers: { 'Content-Type': 'application/pdf' },
        },
      });

    nock(STORAGE_BASE).put('/upload-full').reply(200);

    nock(API_BASE)
      .post('/v1/api/documents/create-from-pdf', (body) => {
        return (
          body &&
          body.file_upload_uuid === FILE_UPLOAD_UUID &&
          body.template_uuid === 'tpl_abc' &&
          body.team_uuid === 'team_xyz' &&
          Array.isArray(body.tags) &&
          body.tags[0] === 'tag_1' &&
          body.tags[1] === 'tag_2' &&
          Array.isArray(body.owner_emails) &&
          body.owner_emails[0] === 'alice@example.com' &&
          body.ai_analysis_enabled === true
        );
      })
      .reply(200, {
        data: {
          uuid: DOC_UUID,
          name: 'Full Options PDF',
          stage: 'done',
          origin: 'pdf',
          created_at: now,
          updated_at: now,
        },
      });

    const bundle = {
      authData: { api_token: API_TOKEN },
      inputData: {
        file: FILE_URL,
        file_name: 'full.pdf',
        name: 'Full Options PDF',
        initial_stage: 'done',
        template_uuid: 'tpl_abc',
        team_uuid: 'team_xyz',
        tags: ['tag_1', 'tag_2'],
        owner_emails: ['alice@example.com'],
        ai_analysis_enabled: true,
      },
    };

    const result = await appTester(
      getPerform('creates', 'create_document_from_pdf'),
      bundle
    );

    expect(result).toMatchObject({
      uuid: DOC_UUID,
      name: 'Full Options PDF',
      stage: 'done',
      origin: 'pdf',
    });

    expect(nock.isDone()).toBe(true);
  });

  it('should use default values when optional fields are omitted', async () => {
    const API_TOKEN = 'test_token_456';
    const FILE_URL = `${FILES_BASE}/docs/contract.pdf`;
    const FILE_UPLOAD_UUID = 'fup_def456';
    const DOC_UUID = 'doc_abc123';
    const now = new Date().toISOString();

    const pdfBytes = Buffer.from('%PDF-1.4\n%mock\n', 'utf8');
    nock(FILES_BASE)
      .get('/docs/contract.pdf')
      .reply(200, pdfBytes, { 'Content-Type': 'application/pdf' });

    nock(API_BASE)
      .post('/v1/api/file-uploads/document-pdf')
      .reply(200, {
        data: {
          url: `${STORAGE_BASE}/upload2`,
          uuid: FILE_UPLOAD_UUID,
          headers: { 'Content-Type': 'application/pdf' },
        },
      });

    nock(STORAGE_BASE).put('/upload2').reply(200);

    nock(API_BASE)
      .post('/v1/api/documents/create-from-pdf', (body) => {
        return (
          body &&
          body.file_upload_uuid === FILE_UPLOAD_UUID &&
          body.file_name === 'uploaded.pdf' &&
          body.name === 'Uploaded PDF' &&
          body.initial_stage === 'draft'
        );
      })
      .reply(200, {
        data: {
          uuid: DOC_UUID,
          name: 'Uploaded PDF',
          stage: 'draft',
          origin: 'pdf',
          created_at: now,
          updated_at: now,
        },
      });

    const bundle = {
      authData: { api_token: API_TOKEN },
      inputData: {
        file: FILE_URL,
      },
    };

    const result = await appTester(
      getPerform('creates', 'create_document_from_pdf'),
      bundle
    );

    expect(result).toMatchObject({
      uuid: DOC_UUID,
      name: 'Uploaded PDF',
      stage: 'draft',
      origin: 'pdf',
    });

    expect(nock.isDone()).toBe(true);
  });

  it('throws when no file URL is provided', async () => {
    const bundle = {
      authData: { api_token: 'test_token' },
      inputData: {},
    };

    await expect(
      appTester(
        getPerform('creates', 'create_document_from_pdf'),
        bundle
      )
    ).rejects.toThrow('Please provide a PDF file.');
  });
});
