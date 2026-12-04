const {describe, it, beforeEach, afterEach} = require('node:test');
const assert = require('node:assert/strict');
const {
  corsHeaders,
  jsonResponse,
  errorResponse,
  createClientError,
  publicErrorMessage
} = require('../common/http');
const {pathAt} = require('../common/translate');

describe('http helpers', () => {
  const previousAllowedOrigins = process.env.ALLOWED_ORIGINS;

  beforeEach(() => {
    delete process.env.ALLOWED_ORIGINS;
  });

  afterEach(() => {
    if (previousAllowedOrigins === undefined) {
      delete process.env.ALLOWED_ORIGINS;
    } else {
      process.env.ALLOWED_ORIGINS = previousAllowedOrigins;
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
