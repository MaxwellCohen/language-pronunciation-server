const {ttsVoices} = require('../common/TTS');
const {getLanguageSupport} = require('../common/translate');
const {buildLanguageSupportData} = require('../common/languageSupportData');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const [voices, languageSupport] = await Promise.all([ttsVoices(), getLanguageSupport()]);
    context.res = jsonResponse(buildLanguageSupportData(voices, languageSupport), 200, req);
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e, req);
  }
};
