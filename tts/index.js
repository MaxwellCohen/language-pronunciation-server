const {tts} = require('../common/TTS');
const {
  textResponse,
  createClientError,
  getRequestParams,
  withHttpApi
} = require('../common/http');

module.exports = withHttpApi(async function (context, req) {
  const params = getRequestParams(req);
  const text = params.text;
  const lang = params.lang;
  const voice = params.voice;

  if (!text || !lang || !voice) {
    throw createClientError('Missing required query params: text, lang, voice');
  }

  const buffer = await tts(text, lang, voice);
  context.res = textResponse(`data:audio/wav;base64,${buffer.toString('base64')}`, 200, req);
});
