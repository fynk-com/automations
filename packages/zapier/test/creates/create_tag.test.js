const { nock, App, appTester, API_BASE, setupNock } = require('../helpers/setup');

describe('creates.create_tag', () => {
  setupNock();

  it('should create a tag with name and color', async () => {
    const TAG_UUID = 'tag_abc123';

    nock(API_BASE)
      .post('/v1/api/tags', { name: 'Warranty', color: '#615fff' })
      .reply(201, {
        data: {
          uuid: TAG_UUID,
          name: 'Warranty',
          color: '#615fff',
        },
      });

    const bundle = {
      authData: { api_token: 'test_token' },
      inputData: {
        name: 'Warranty',
        color: '#615fff',
      },
    };

    const result = await appTester(
      App.creates['create_tag'].operation.perform,
      bundle
    );

    expect(result).toMatchObject({
      uuid: TAG_UUID,
      name: 'Warranty',
      color: '#615fff',
    });
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors', async () => {
    nock(API_BASE)
      .post('/v1/api/tags')
      .reply(422, { message: 'Validation failed' });

    const bundle = {
      authData: { api_token: 'test_token' },
      inputData: {
        name: '',
        color: 'invalid',
      },
    };

    await expect(
      appTester(App.creates['create_tag'].operation.perform, bundle)
    ).rejects.toThrow();
    expect(nock.isDone()).toBe(true);
  });
});
