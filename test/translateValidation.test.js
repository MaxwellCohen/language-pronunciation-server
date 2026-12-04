const {describe, it, beforeEach, afterEach, mock} = require('node:test');
const assert = require('node:assert/strict');

describe('translate validation and shaping', () => {
  const previous = {};
  const keys = [
    'TRANSLATOR_TEXT_SUBSCRIPTION_KEY',
    'TRANSLATOR_TEXT_ENDPOINT'
  ];

  beforeEach(() => {
    keys.forEach((key) => {
      previous[key] = process.env[key];
    });
    process.env.TRANSLATOR_TEXT_SUBSCRIPTION_KEY = 'translator-key';
    process.env.TRANSLATOR_TEXT_ENDPOINT = 'https://api.cognitive.microsofttranslator.com/';
  });

  afterEach(() => {
    mock.restoreAll();
    keys.forEach((key) => {
      if (previous[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous[key];
      }
    });
  });

  it('rejects translate calls missing required params', async () => {
    const {translate} = require('../common/translate');
    await assert.rejects(
      () => translate({text: 'hi', from: 'en'}),
      (err) => {
        assert.match(err.message, /Missing required query params/);
        assert.equal(err.statusCode, 400);
        assert.equal(err.expose, true);
        return true;
      }
    );
  });

  it('rejects oversized translate text before calling Azure', async () => {
    process.env.MAX_TEXT_LENGTH = '4';
    delete require.cache[require.resolve('../common/translate')];
    delete require.cache[require.resolve('../common/http')];
    const {translate} = require('../common/translate');
    await assert.rejects(
      () => translate({text: 'hello', from: 'en', to: 'fr'}),
      /maximum length of 4/
    );
  });

  it('rejects transliterate calls missing required params', async () => {
    const {translaterate} = require('../common/translate');
    await assert.rejects(
      () => translaterate({text: '你好', language: 'zh-Hans'}),
      (err) => {
        assert.match(err.message, /fromScript/);
        assert.equal(err.statusCode, 400);
        return true;
      }
    );
  });

  it('shapes successful translate responses', async () => {
    mock.method(global, 'fetch', async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify([{
        translations: [
          {text: '你好', transliteration: {text: 'nǐ hǎo'}},
          {text: 'hello', transliteration: {text: 'hello'}}
        ]
      }])
    }));

    // Re-require after mock is active is unnecessary; fetch is looked up at call time.
    delete require.cache[require.resolve('../common/translate')];
    delete require.cache[require.resolve('../common/http')];
    const {translate} = require('../common/translate');
    const result = await translate({text: '你好', from: 'zh-Hans', to: 'en'});
    assert.deepEqual(result, {
      text: '你好',
      textTransliteration: 'nǐ hǎo',
      translation: 'hello',
      translationTransliteration: 'hello'
    });
  });
});
