const API_BASE = 'https://app.fynk.com';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

const ACCEPT_HEADER = {
  Accept: 'application/json',
};

const REMOVE_MISSING = {
  body: false,
  params: false,
};

function buildRequestOptions({ url, method = 'GET', headers, params = {}, body }) {
  const opts = {
    url,
    method,
    headers: headers || (method === 'GET' ? ACCEPT_HEADER : JSON_HEADERS),
    params,
    removeMissingValuesFrom: REMOVE_MISSING,
  };
  if (body !== undefined) {
    opts.body = body;
  }
  return opts;
}

function mapListResponse(response) {
  return response.json['data'].map((item) => ({
    id: item['uuid'],
    ...item,
  }));
}

function extractData(response) {
  return response.json['data'];
}

module.exports = {
  API_BASE,
  JSON_HEADERS,
  ACCEPT_HEADER,
  REMOVE_MISSING,
  buildRequestOptions,
  mapListResponse,
  extractData,
};
