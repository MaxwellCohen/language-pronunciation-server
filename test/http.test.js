const {describe, it} = require('node:test');
const assert = require('node:assert/strict');
const {
  corsHeaders,
  jsonResponse,
  errorResponse
} = require('../common/http');
const {pathAt} = require('../common/translate');

describe('http helpers', () => {
  it('adds CORS headers for browser clients', () => {
    const headers = corsHeaders({'Content-Type': 'application/json'});
    assert.equal(headers['Access-Control-Allow-Origin'], '*');
    assert.equal(headers['Content-Type'], 'application/json');
  });

  it('builds JSON responses with CORS', () => {
    const res = jsonResponse({ok: true}, 201);
    assert.equal(res.status, 201);
    assert.deepEqual(res.body, {ok: true});
    assert.equal(res.headers['Access-Control-Allow-Origin'], '*');
  });

  it('maps thrown status codes into error responses', () => {
    const err = new Error('Missing required query params: text');
    err.statusCode = 400;
    const res = errorResponse(err);
    assert.equal(res.status, 400);
    assert.deepEqual(res.body, {error: 'Missing required query params: text'});
  });

  it('defaults unknown failures to 502', () => {
    const res = errorResponse(new Error('upstream down'));
    assert.equal(res.status, 502);
    assert.deepEqual(res.body, {error: 'upstream down'});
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
