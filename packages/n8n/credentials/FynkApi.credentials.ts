import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class FynkApi implements ICredentialType {
	name = 'fynkApi';

	// eslint-disable-next-line n8n-nodes-base/cred-class-field-display-name-miscased
	displayName = 'fynk API';

	icon: Icon = { light: 'file:fynk.svg', dark: 'file:fynk.dark.svg' };

	documentationUrl = 'https://github.com/fynk-com/automations/tree/main/packages/n8n#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'Access Token',
			name: 'accessToken',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.accessToken}}',
				// Minimum API version: fynk ignores it if the account's default version is newer.
				'Fynk-Api-Version': '2025-07-31',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://app.fynk.com/v1/api',
			url: '/me',
		},
	};
}
