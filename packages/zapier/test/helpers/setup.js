const zapier = require('zapier-platform-core');
const nock = require('nock');
const App = require('../../index');

zapier.tools.env.inject();

const appTester = zapier.createAppTester(App);
const API_BASE = 'https://app.fynk.com';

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

module.exports = { zapier, nock, App, appTester, API_BASE, setupNock };
