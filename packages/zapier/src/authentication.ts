import type { Authentication, Bundle, HttpResponse, ZObject } from 'zapier-platform-core';

import type { ApiItem, ApiResponse, RequestOptions } from './shared/request.js';

const test = async (z: ZObject, _bundle: Bundle) => {
  const options: RequestOptions = {
    url: 'https://app.fynk.com/v1/api/me',
    method: 'GET',
    headers: {},
    params: {},
    removeMissingValuesFrom: {
      body: false,
      params: false,
    },
  };

  return z.request(options).then((response: HttpResponse<ApiResponse<ApiItem>>) => {
    const results = response.data;

    // You can do any parsing you need for results here before returning them

    return results['data'];
  });
};

export default {
  type: 'custom',
  test: test,
  fields: [
    {
      helpText:
        'Enter your fynk **API Key**. [Click here](https://app.fynk.com/account-settings/integrations/api) to open the **API Integrations** page in fynk. Click the "Create Token" button to create a new key. **Be sure to select the permissions (Roles) needed for your use on Zapier.** If you need help, you can reach out to our customer support team via the chat bubble in the bottom right corner.',
      computed: false,
      key: 'api_token',
      required: true,
      label: 'API Token',
      type: 'string',
    },
  ],
  customConfig: {},
  connectionLabel: '{{bundle.inputData.account.name}}',
} satisfies Authentication;
