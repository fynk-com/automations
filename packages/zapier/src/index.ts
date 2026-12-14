import zapier, { defineApp } from 'zapier-platform-core';

import packageJson from '../package.json' with { type: 'json' };

import authentication from './authentication.js';
import newDocumentTrigger from './triggers/new_document.js';
import newTemplateTrigger from './triggers/new_template.js';
import newSignedDocumentTrigger from './triggers/new_signed_document.js';
import newDynamicFieldTrigger from './triggers/new_dynamic_field.js';
import newMetadataValueTrigger from './triggers/new_metadata_value.js';
import newPartyTrigger from './triggers/new_party.js';
import newSignatoryTrigger from './triggers/new_signatory.js';
import newTagTrigger from './triggers/new_tag.js';
import newTeamTrigger from './triggers/new_team.js';
import createDocumentFromPdfCreate from './creates/create_document_from_pdf.js';
import createTagCreate from './creates/create_tag.js';
import createDocumentFromTemplateCreate from './creates/create_document_from_template.js';
import updateDynamicFieldCreate from './creates/update_dynamic_field.js';
import moveDocumentToReviewStageCreate from './creates/move_document_to_review_stage.js';
import moveDocumentToSigningStageCreate from './creates/move_document_to_signing_stage.js';
import addSignatoryToDocumentCreate from './creates/add_signatory_to_document.js';
import updatePartyOfDocumentCreate from './creates/update_party_of_document.js';
import listDynamicFieldsSearch from './searches/list_dynamic_fields.js';
import findDocumentDownloadUrlSearch from './searches/find_document_download_url.js';
import findDocumentMetadataValuesSearch from './searches/find_document_metadata_values.js';
import findDocumentMetadataValueSearch from './searches/find_document_metadata_value.js';
import findDocumentPartiesSearch from './searches/find_document_parties.js';
import findSignatoriesSearch from './searches/find_signatories.js';
import findDynamicFieldSearch from './searches/find_dynamic_field.js';

export default defineApp({
  version: packageJson.version,
  platformVersion: zapier.version,
  flags: {
    skipThrowForStatus: false,
    cleanInputData: false,
  },
  authentication: authentication,
  requestTemplate: {
    params: {},
    headers: {
      Authorization: 'Bearer {{bundle.authData.api_token}}',
      'X-API-TOKEN': '{{bundle.authData.api_token}}',
      'Fynk-Api-Version': '2025-07-31',
    },
  },
  triggers: {
    [newDocumentTrigger.key]: newDocumentTrigger,
    [newTemplateTrigger.key]: newTemplateTrigger,
    [newSignedDocumentTrigger.key]: newSignedDocumentTrigger,
    [newDynamicFieldTrigger.key]: newDynamicFieldTrigger,
    [newMetadataValueTrigger.key]: newMetadataValueTrigger,
    [newPartyTrigger.key]: newPartyTrigger,
    [newSignatoryTrigger.key]: newSignatoryTrigger,
    [newTagTrigger.key]: newTagTrigger,
    [newTeamTrigger.key]: newTeamTrigger,
  },
  creates: {
    [createDocumentFromTemplateCreate.key]: createDocumentFromTemplateCreate,
    [createDocumentFromPdfCreate.key]: createDocumentFromPdfCreate,
    [createTagCreate.key]: createTagCreate,
    [updateDynamicFieldCreate.key]: updateDynamicFieldCreate,
    [moveDocumentToReviewStageCreate.key]: moveDocumentToReviewStageCreate,
    [moveDocumentToSigningStageCreate.key]: moveDocumentToSigningStageCreate,
    [addSignatoryToDocumentCreate.key]: addSignatoryToDocumentCreate,
    [updatePartyOfDocumentCreate.key]: updatePartyOfDocumentCreate,
  },
  searches: {
    [listDynamicFieldsSearch.key]: listDynamicFieldsSearch,
    [findDocumentDownloadUrlSearch.key]: findDocumentDownloadUrlSearch,
    [findDocumentMetadataValuesSearch.key]: findDocumentMetadataValuesSearch,
    [findDocumentMetadataValueSearch.key]: findDocumentMetadataValueSearch,
    [findDocumentPartiesSearch.key]: findDocumentPartiesSearch,
    [findSignatoriesSearch.key]: findSignatoriesSearch,
    [findDynamicFieldSearch.key]: findDynamicFieldSearch,
  },
});
