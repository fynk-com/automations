import type { Bundle, Create, ZObject } from 'zapier-platform-core';
import { API_BASE, buildRequestOptions, extractData } from '../shared/request.js';
import type { UnmergedRequestOptions } from '../shared/request.js';
import { teamUuidField, tagUuidField } from '../shared/input_fields.js';
import { stageTransitionCoreOutputFields, createDocumentPartyOutputFields, createDocumentDynamicFieldOutputFields, stageTransitionMetadataOutputFields, tagOutputFields } from '../shared/output_fields.js';

type CreateFromPdfInput = {
  file?: string;
  file_name?: string;
  name?: string;
  initial_stage?: string;
  template_uuid?: string;
  team_uuid?: string;
  tags?: string[];
  owner_emails?: string[];
  ai_analysis_enabled?: boolean | string;
};

interface FileUpload {
  uuid: string;
  url: string;
  headers?: Record<string, string>;
}

const perform = async (z: ZObject, bundle: Bundle<CreateFromPdfInput>) => {
  const fileUrl = bundle.inputData.file;
  if (!fileUrl) {
    throw new z.errors.Error(
      'Please provide a PDF file.',
      'MissingFile',
      400
    );
  }

  // 1) Download the PDF binary from the hydration/file URL.
  // merge: false prevents global requestTemplate auth headers from leaking.
  const fileRequest: UnmergedRequestOptions & { raw: true } = {
    url: fileUrl,
    method: 'GET',
    raw: true,
    merge: false,
  };
  const fileResp = await z.request(fileRequest);
  const fileBuffer = await fileResp.buffer();

  // 2) Get a presigned upload URL from fynk.
  const uploadData = await z
    .request(buildRequestOptions({
      url: `${API_BASE}/v1/api/file-uploads/document-pdf`,
      method: 'POST',
      body: {},
    }))
    .then(extractData<FileUpload>);

  // 3) PUT the PDF binary to the presigned S3 URL.
  // merge: false prevents global auth headers from breaking the S3 signature.
  const uploadRequest: UnmergedRequestOptions = {
    url: uploadData.url,
    method: 'PUT',
    headers: uploadData.headers || { 'Content-Type': 'application/pdf' },
    body: fileBuffer,
    merge: false,
  };
  await z.request(uploadRequest);

  // 4) Create the document from the uploaded PDF.
  return z
    .request(buildRequestOptions({
      url: `${API_BASE}/v1/api/documents/create-from-pdf`,
      method: 'POST',
      body: {
        file_upload_uuid: uploadData.uuid,
        file_name: bundle.inputData.file_name || 'uploaded.pdf',
        initial_stage: bundle.inputData.initial_stage || 'draft',
        name:
          bundle.inputData.name ||
          bundle.inputData.file_name ||
          'Uploaded PDF',
        ...(bundle.inputData.template_uuid && { template_uuid: bundle.inputData.template_uuid }),
        ...(bundle.inputData.team_uuid && { team_uuid: bundle.inputData.team_uuid }),
        ...(bundle.inputData.tags && { tags: bundle.inputData.tags }),
        ...(bundle.inputData.owner_emails && { owner_emails: bundle.inputData.owner_emails }),
        ...(bundle.inputData.ai_analysis_enabled !== undefined && { ai_analysis_enabled: bundle.inputData.ai_analysis_enabled }),
      },
    }))
    .then(extractData);
};

export default {
  operation: {
    perform,
    inputFields: [
      {
        key: 'file',
        label: 'PDF File',
        type: 'file',
        required: true,
        helpText:
          'Map the PDF file/attachment from the previous step.',
      },
      {
        key: 'file_name',
        label: 'File Name',
        type: 'string',
        required: false,
        helpText: 'Optional file name (e.g., "NDA.pdf").',
      },
      {
        key: 'name',
        label: 'Document Name',
        type: 'string',
        required: false,
        helpText: 'Name of the document in fynk.',
      },
      {
        key: 'initial_stage',
        label: 'Initial Stage',
        type: 'string',
        required: false,
        choices: ['draft', 'done'],
        helpText:
          'Use "draft" for documents that still need signatures, or "done" for already-finalized documents.',
      },
      {
        key: 'template_uuid',
        label: 'Template',
        type: 'string',
        required: false,
        dynamic: 'new_template.uuid.name',
        helpText:
          'Optionally select a template to copy settings (parties, metadata, etc.) from.',
      },
      teamUuidField('Select the team to assign this document to.'),
      tagUuidField('Select tags to associate with the document.'),
      {
        key: 'owner_emails',
        label: 'Owner Emails',
        type: 'string',
        required: false,
        list: true,
        helpText: 'Email addresses of users who should own the document.',
      },
      {
        key: 'ai_analysis_enabled',
        label: 'AI Analysis',
        type: 'boolean',
        required: false,
        helpText:
          'Controls whether AI analysis runs automatically when the document is created.',
      },
    ],
    sample: {
      uuid: '123456-1234-5678-1234-123456789',
      name: 'Uploaded NDA',
      signature_type: null,
      sequential_signing: false,
      origin: 'pdf',
      stage: 'draft',
      locale: null,
      template_uuid: null,
      external_signatory_invitation_message: null,
      created_at: '2025-08-01T10:15:00Z',
      updated_at: '2025-08-01T10:15:05Z',
      archived_at: null,
      parties: [],
      teams: [],
      signatories: [],
      dynamic_fields: [],
      metadata_values: [
        {
          uuid: '1111-1234-5678-1234-123456789',
          metadata: {
            uuid: '2222-1234-5678-12345-123456789',
            type: 'system_autofilled',
            value_type: 'timestamp',
            name: 'created_date',
            display_name: 'Created Date',
            settings: null,
            select_values: null,
            always_exists: true,
            description:
              'The created date refers to the date the contract was initially drafted.',
          },
          reference_dynamic_field_uuid: null,
          value_source: 'autofilled',
          value: '2025-08-01T10:15:00+00:00',
          value_currency_monthly: null,
          value_currency_yearly: null,
          computed_status: null,
          computed_value: null,
          is_attached: false,
          computed_at: null,
        },
      ],
      tags: [],
    },
    outputFields: [
      ...stageTransitionCoreOutputFields,
      ...createDocumentPartyOutputFields,
      ...createDocumentDynamicFieldOutputFields,
      ...stageTransitionMetadataOutputFields,
      ...tagOutputFields,
    ],
  },
  display: {
    description: 'Create a new document in fynk from a PDF file.',
    hidden: false,
    label: 'Create Document From PDF',
  },
  key: 'create_document_from_pdf',
  noun: 'Document',
} satisfies Create;
