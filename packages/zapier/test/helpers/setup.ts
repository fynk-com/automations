import { beforeAll, afterAll, afterEach } from 'vitest';
import zapier from 'zapier-platform-core';
import type { Bundle, ZObject } from 'zapier-platform-core';
import nock from 'nock';
import App from '../../src/index.js';

zapier.tools.env.inject();

const appTester = zapier.createAppTester(App);
const API_BASE = 'https://app.fynk.com';

// Tests assert on loosely shaped API payloads, so results are `any` here on purpose.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Perform = (z: ZObject, bundle: Bundle) => Promise<any>;

/** The `perform` function of a trigger, create or search, looked up the way Zapier does. */
function getPerform(kind: 'triggers' | 'creates' | 'searches', key: string): Perform {
  const perform = App[kind]?.[key]?.operation.perform;
  if (typeof perform !== 'function') {
    throw new Error(`${kind}.${key} has no perform function`);
  }
  return perform as Perform;
}

function setupNock() {
  beforeAll(() => {
    nock.disableNetConnect();
  });

  afterEach(() => {
    nock.cleanAll();
  });

  afterAll(() => {
    nock.enableNetConnect();
  });
}

export { zapier, nock, App, appTester, API_BASE, setupNock, getPerform };
