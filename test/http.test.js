const {describe, it, beforeEach, afterEach} = require('node:test');
const assert = require('node:assert/strict');
const {
  corsHeaders,
  jsonResponse,
  errorResponse,
  createClientError,
  publicErrorMessage,
  getRequestParams,
  ensureTextLength,
  withHttpApi
} = require('../common/http');
const {pathAt} = require('../common/translate');

describe('http helpers', () => {
  const previousAllowedOrigins = process.env.ALLOWED_ORIGINS;
  const previousMaxTextLength = process.env.MAX_TEXT_LENGTH;

  beforeEach(() => {
    delete process.env.ALLOWED_ORIGINS;
    delete process.env.MAX_TEXT_LENGTH;
  });

  afterEach(() => {
    if (previousAllowedOrigins === undefined) {
      delete process.env.ALLOWED_ORIGINS;
    } else {
      process.env.ALLOWED_ORIGINS = previousAllowedOrigins;
    }
    if (previousMaxTextLength === undefined) {
      delete process.env.MAX_TEXT_LENGTH;
    } else {
      process.env.MAX_TEXT_LENGTH = previousMaxTextLength;
    }
  });

  it('omits CORS headers when ALLOWED_ORIGINS is unset', () => {
    const req = {headers: {origin: 'https://app.example'}};
    const headers = corsHeaders(req, {'Content-Type': 'application/json'});
    assert.equal(headers['Access-Control-Allow-Origin'], undefined);
    assert.equal(headers['Content-Type'], 'application/json');
  });

  it('echoes only allowlisted origins', () => {
    process.env.ALLOWED_ORIGINS = 'https://app.example, http://localhost:3000';
    const allowed = corsHeaders({headers: {origin: 'http://localhost:3000'}});
    assert.equal(allowed['Access-Control-Allow-Origin'], 'http://localhost:3000');
    assert.equal(allowed.Vary, 'Origin');

    const denied = corsHeaders({headers: {origin: 'https://evil.example'}});
    assert.equal(denied['Access-Control-Allow-Origin'], undefined);
  });

  it('builds JSON responses without wildcard CORS', () => {
    const res = jsonResponse({ok: true}, 201, {headers: {origin: 'https://app.example'}});
    assert.equal(res.status, 201);
    assert.deepEqual(res.body, {ok: true});
    assert.equal(res.headers['Access-Control-Allow-Origin'], undefined);
  });

  it('exposes safe client validation errors', () => {
    const err = createClientError('Missing required query params: text');
    const res = errorResponse(err, {headers: {}});
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, {error: 'Missing required query params: text'});
  });

  it('hides upstream error details from clients', () => {
    const err = new Error('Request failed (401): {"error":{"message":"invalid subscription key"}}');
    err.statusCode = 401;
    const res = errorResponse(err, {headers: {}});
    assert.equal(res.status, 401);
    assert.deepEqual(res.body, {error: 'Upstream request failed'});
    assert.equal(
      publicErrorMessage(err, 401),
      'Upstream request failed'
    );
  });

  it('defaults unknown failures to a generic 502', () => {
    const res = errorResponse(new Error('socket hang up'), {headers: {}});
    assert.equal(res.status, 502);
    assert.deepEqual(res.body, {error: 'Upstream request failed'});
  });

  it('merges query params with JSON body fields', () => {
    assert.deepEqual(getRequestParams({
      query: {from: 'en', text: 'query'},
      body: {text: 'body', to: 'fr'}
    }), {
      from: 'en',
      text: 'body',
      to: 'fr'
    });
  });

  it('rejects oversized text payloads', () => {
    process.env.MAX_TEXT_LENGTH = '5';
    assert.throws(() => ensureTextLength('123456'), /maximum length of 5/);
    assert.equal(ensureTextLength('12345'), '12345');
  });

  it('handles CORS preflight through withHttpApi', async () => {
    process.env.ALLOWED_ORIGINS = 'http://localhost:3000';
    const handler = withHttpApi(async () => {
      throw new Error('should not run');
    });
    const context = {log() {}};
    await handler(context, {
      method: 'OPTIONS',
      headers: {origin: 'http://localhost:3000'}
    });
    assert.equal(context.res.status, 204);
    assert.equal(context.res.headers['Access-Control-Allow-Origin'], 'http://localhost:3000');
  });
});

describe('pathAt', () => {
  it('reads nested translation fields', () => {
    const data = [{
      translations: [
        {text: '你好', transliteration: {text: 'ni hao'}},
        {text: 'hello', transliteration: {text: 'hello'}}
      ]
    }];
    assert.equal(pathAt(data, '0.translations.0.text'), '你好');
    assert.equal(pathAt(data, '0.translations.1.transliteration.text'), 'hello');
    assert.equal(pathAt(data, '0.missing', null), null);
  });
});
