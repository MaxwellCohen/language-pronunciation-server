const {ttsVoices} = require('../common/TTS');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context) {
  try {
    const data = await ttsVoices();
    context.res = jsonResponse(data);
  } catch (err) {
    context.log(err);
    context.res = errorResponse(err);
  }
};
