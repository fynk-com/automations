import type { HttpRequestOptions, HttpResponse } from 'zapier-platform-core';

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

/** Every fynk API response wraps its payload in `{ data: ... }`. */
interface ApiResponse<T> {
  data: T;
}

/** A fynk API resource: always has a `uuid`; other fields vary by resource. */
interface ApiItem {
  uuid: string;
  [key: string]: unknown;
}

type RequestOptions = HttpRequestOptions & { url: string };

/**
 * A request that skips the app's `requestTemplate` (and so its auth headers). zapier-platform-core
 * honours `merge` (see its prepare-request middleware) but its types don't declare it.
 */
type UnmergedRequestOptions = RequestOptions & { merge: false };

interface RequestSpec {
  url: string;
  method?: HttpRequestOptions['method'];
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  body?: HttpRequestOptions['body'];
}

function buildRequestOptions({
  url,
  method = 'GET',
  headers,
  params = {},
  body,
}: RequestSpec): RequestOptions {
  const opts: RequestOptions = {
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

function mapListResponse<T extends ApiItem>(
  response: HttpResponse<ApiResponse<T[]>>,
): Array<T & { id: string }> {
  return response.data['data'].map((item) => ({
    id: item['uuid'],
    ...item,
  }));
}

function extractData<T = ApiItem>(response: HttpResponse<ApiResponse<T>>): T {
  return response.data['data'];
}

export type { ApiResponse, ApiItem, RequestOptions, UnmergedRequestOptions };
export {
  API_BASE,
  JSON_HEADERS,
  ACCEPT_HEADER,
  REMOVE_MISSING,
  buildRequestOptions,
  mapListResponse,
  extractData,
};
