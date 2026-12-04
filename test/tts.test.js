const {describe, it, beforeEach, afterEach, mock} = require('node:test');
const assert = require('node:assert/strict');

describe('tts', () => {
  const keys = ['SPEECH_SERVICE_KEY', 'SPEECH_SERVICE_REGION'];
  const previous = {};

  beforeEach(() => {
    keys.forEach((key) => {
      previous[key] = process.env[key];
    });
    process.env.SPEECH_SERVICE_KEY = 'speech-key';
    process.env.SPEECH_SERVICE_REGION = 'eastus';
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

  it('rejects missing TTS parameters', async () => {
    delete require.cache[require.resolve('../common/TTS')];
    const {tts} = require('../common/TTS');
    await assert.rejects(
      () => tts('', 'en-US', 'en-US-JennyNeural'),
      (err) => {
        assert.equal(err.statusCode, 400);
        return true;
      }
    );
  });

  it('returns binary audio from the speech service', async () => {
    const audio = Buffer.from('RIFF....WAVE');
    mock.method(global, 'fetch', async (url, options) => {
      assert.match(String(url), /eastus\.tts\.speech\.microsoft\.com\/cognitiveservices\/v1/);
      assert.equal(options.method, 'POST');
      assert.equal(options.headers['Ocp-Apim-Subscription-Key'], 'speech-key');
      assert.match(options.body, /en-US-JennyNeural/);
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        arrayBuffer: async () => audio
      };
    });

    delete require.cache[require.resolve('../common/TTS')];
    delete require.cache[require.resolve('../common/http')];
    const {tts} = require('../common/TTS');
    const result = await tts('hello', 'en-US', 'en-US-JennyNeural');
    assert.ok(Buffer.isBuffer(result));
    assert.equal(result.toString(), audio.toString());
  });
});
