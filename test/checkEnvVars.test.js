const {describe, it, beforeEach, afterEach} = require('node:test');
const assert = require('node:assert/strict');
const {getSpeechEnvVars, getTranslateEnvVars} = require('../common/checkEnvVars');

describe('checkEnvVars', () => {
  const keys = [
    'SPEECH_SERVICE_KEY',
    'SPEECH_SERVICE_REGION',
    'TRANSLATOR_TEXT_SUBSCRIPTION_KEY',
    'TRANSLATOR_TEXT_ENDPOINT'
  ];
  const previous = {};

  beforeEach(() => {
    keys.forEach((key) => {
      previous[key] = process.env[key];
      delete process.env[key];
    });
  });

  afterEach(() => {
    keys.forEach((key) => {
      if (previous[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous[key];
      }
    });
  });

  it('returns speech env vars when set', () => {
    process.env.SPEECH_SERVICE_KEY = 'speech-key';
    process.env.SPEECH_SERVICE_REGION = 'eastus';
    assert.deepEqual(getSpeechEnvVars(), {
      subscriptionKey: 'speech-key',
      serviceRegion: 'eastus'
    });
  });

  it('throws when speech key is missing', () => {
    process.env.SPEECH_SERVICE_REGION = 'eastus';
    assert.throws(() => getSpeechEnvVars(), /subscription key/i);
  });

  it('throws when speech region is missing', () => {
    process.env.SPEECH_SERVICE_KEY = 'speech-key';
    assert.throws(() => getSpeechEnvVars(), /SPEECH SERVICE REGION/i);
  });

  it('returns translator env vars when set', () => {
    process.env.TRANSLATOR_TEXT_SUBSCRIPTION_KEY = 'translator-key';
    process.env.TRANSLATOR_TEXT_ENDPOINT = 'https://api.cognitive.microsofttranslator.com/';
    assert.deepEqual(getTranslateEnvVars(), {
      subscriptionKey: 'translator-key',
      endpoint: 'https://api.cognitive.microsofttranslator.com/'
    });
  });

  it('throws when translator env vars are missing', () => {
    assert.throws(() => getTranslateEnvVars(), /TRANSLATOR_TEXT_SUBSCRIPTION_KEY/);
  });
});
