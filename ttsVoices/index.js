const {ttsVoices} = require('../common/TTS');
const {jsonResponse, withHttpApi} = require('../common/http');

module.exports = withHttpApi(async function (context, req) {
  const data = await ttsVoices();
  context.res = jsonResponse(data, 200, req);
});
