const {ttsVoices} = require('../common/TTS');
const {getLanguageSupport} = require('../common/translate');
const {buildLanguageSupportData} = require('../common/languageSupportData');
const {jsonResponse, withHttpApi} = require('../common/http');

module.exports = withHttpApi(async function (context, req) {
  const [voices, languageSupport] = await Promise.all([ttsVoices(), getLanguageSupport()]);
  context.res = jsonResponse(buildLanguageSupportData(voices, languageSupport), 200, req);
});
