const {ttsVoices} = require('../common/TTS');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const data = await ttsVoices();
    context.res = jsonResponse(data, 200, req);
  } catch (err) {
    context.log(err);
    context.res = errorResponse(err, req);
  }
};
