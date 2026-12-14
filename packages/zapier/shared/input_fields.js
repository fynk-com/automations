function documentUuidField(helpText) {
  return {
    key: 'document',
    label: 'Document UUID',
    type: 'string',
    helpText: helpText || 'Map the Document UUID from a previous step (e.g. Create Document), or select an existing document from the dropdown.',
    dynamic: 'new_document.uuid.name',
    required: true,
    list: false,
    altersDynamicFields: false,
  };
}

function templateUuidField(helpText) {
  return {
    key: 'template_uuid',
    label: 'Template',
    type: 'string',
    helpText: helpText || 'Select the template to create a document from.',
    dynamic: 'new_template.uuid.name',
    required: true,
    list: false,
    altersDynamicFields: true,
  };
}

function teamUuidField(helpText) {
  return {
    key: 'team_uuid',
    label: 'Team',
    type: 'string',
    helpText: helpText || 'Select the team to assign this document to.',
    dynamic: 'new_team.uuid.name',
    required: false,
    list: false,
  };
}

function tagUuidField(helpText) {
  return {
    key: 'tags',
    label: 'Tags',
    type: 'string',
    helpText: helpText || 'Select tags to assign to the document.',
    dynamic: 'new_tag.uuid.name',
    required: false,
    list: true,
  };
}

module.exports = { documentUuidField, templateUuidField, teamUuidField, tagUuidField };
