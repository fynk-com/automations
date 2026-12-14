const authentication = require('./authentication');
const newDocumentTrigger = require('./triggers/new_document.js');
const newTemplateTrigger = require('./triggers/new_template.js');
const newSignedDocumentTrigger = require('./triggers/new_signed_document.js');
const newDynamicFieldTrigger = require('./triggers/new_dynamic_field.js');
const newMetadataValueTrigger = require('./triggers/new_metadata_value.js');
const newPartyTrigger = require('./triggers/new_party.js');
const newSignatoryTrigger = require('./triggers/new_signatory.js');
const newTagTrigger = require('./triggers/new_tag.js');
const newTeamTrigger = require('./triggers/new_team.js');
const createDocumentFromPdfCreate = require('./creates/create_document_from_pdf.js');
const createTagCreate = require('./creates/create_tag.js');
const createDocumentFromTemplateCreate = require('./creates/create_document_from_template.js');
const updateDynamicFieldCreate = require('./creates/update_dynamic_field.js');
const moveDocumentToReviewStageCreate = require('./creates/move_document_to_review_stage.js');
const moveDocumentToSigningStageCreate = require('./creates/move_document_to_signing_stage.js');
const addSignatoryToDocumentCreate = require('./creates/add_signatory_to_document.js');
const updatePartyOfDocumentCreate = require('./creates/update_party_of_document.js');
const listDynamicFieldsSearch = require('./searches/list_dynamic_fields.js');
const findDocumentDownloadUrlSearch = require('./searches/find_document_download_url.js');
const findDocumentMetadataValuesSearch = require('./searches/find_document_metadata_values.js');
const findDocumentMetadataValueSearch = require('./searches/find_document_metadata_value.js');
const findDocumentPartiesSearch = require('./searches/find_document_parties.js');
const findSignatoriesSearch = require('./searches/find_signatories.js');
const findDynamicFieldSearch = require('./searches/find_dynamic_field.js');

module.exports = {
  version: require('./package.json').version,
  platformVersion: require('zapier-platform-core').version,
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
};
