import { describe, it, expect } from 'vitest';
import { nock, appTester, API_BASE, setupNock, getPerform } from '../helpers/setup.js';

describe('creates.update_dynamic_field', () => {
  setupNock();

  it('updates a textarea field with a string value', async () => {
    const document = 'doc_123';
    const dynamic_field = 'df_456';
    const newValue = 'Offer';

    const apiResponse = {
      data: {
        uuid: dynamic_field,
        type: 'textarea',
        name: 'intended subject',
        value: newValue,
      },
    };

    nock(API_BASE)
      .put(`/v1/api/documents/${document}/dynamic-fields/${dynamic_field}`, (body) => {
        return body && Object.prototype.hasOwnProperty.call(body, 'value') && body.value === newValue;
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: {
        document,
        dynamic_field,
        value: newValue,
      },
    };

    const result = await appTester(
      getPerform('creates', 'update_dynamic_field'),
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: dynamic_field,
      value: newValue,
    });
    expect(nock.isDone()).toBe(true);
  });

  it('clears a field by sending null', async () => {
    const document = 'doc_abc';
    const dynamic_field = 'df_clear';

    const apiResponse = {
      data: {
        uuid: dynamic_field,
        type: 'textarea',
        name: 'intended subject',
        value: null,
      },
    };

    nock(API_BASE)
      .put(`/v1/api/documents/${document}/dynamic-fields/${dynamic_field}`, (body) => {
        // We explicitly send { value: null }
        return body && Object.prototype.hasOwnProperty.call(body, 'value') && body.value === null;
      })
      .reply(200, apiResponse);

    const bundle = {
      inputData: {
        document,
        dynamic_field,
        value: null,
      },
    };

    const result = await appTester(
      getPerform('creates', 'update_dynamic_field'),
      bundle
    );

    expect(result).toBeDefined();
    expect(result).toMatchObject({
      uuid: dynamic_field,
      value: null,
    });
    expect(nock.isDone()).toBe(true);
  });

  it('bubbles up API errors for invalid value format', async () => {
    const document = 'doc_err';
    const dynamic_field = 'df_err';

    nock(API_BASE)
      .put(`/v1/api/documents/${document}/dynamic-fields/${dynamic_field}`)
      .reply(422, { error: 'Invalid value format for field type' });

    const bundle = {
      inputData: {
        document,
        dynamic_field,
        value: 'bad-format-here',
      },
    };

    await expect(
      appTester(
        getPerform('creates', 'update_dynamic_field'),
        bundle
      )
    ).rejects.toThrow();

    expect(nock.isDone()).toBe(true);
  });

  it('fails fast when required identifiers are missing', async () => {
    const bundle = { inputData: { value: 'anything' } }; // no document or dynamic_field

    await expect(
      appTester(
        getPerform('creates', 'update_dynamic_field'),
        bundle
      )
    ).rejects.toThrow();
  });
});
