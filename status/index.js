const {jsonResponse, withHttpApi} = require('../common/http');

const DEFAULT_WEBSITE =
  'https://languagepronunciation.blob.core.windows.net/languagepronunciationwebpage/index.html';

module.exports = withHttpApi(async function (context, req) {
  context.res = jsonResponse({
    ok: true,
    service: 'language-pronunciation-server',
    website: process.env.WEBSITE_URL || DEFAULT_WEBSITE,
    endpoints: [
      '/api/status',
      '/api/translate',
      '/api/translaterate',
      '/api/tts',
      '/api/ttsVoices',
      '/api/token',
      '/api/languagesSupported',
      '/api/languageSuportData'
    ]
  }, 200, req);
});
