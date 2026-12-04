const {tts} = require('../common/TTS');
const {textResponse, errorResponse, createClientError} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const text = req.query && req.query.text;
    const lang = req.query && req.query.lang;
    const voice = req.query && req.query.voice;

    if (!text || !lang || !voice) {
      throw createClientError('Missing required query params: text, lang, voice');
    }

    const buffer = await tts(text, lang, voice);
    context.res = textResponse(`data:audio/wav;base64,${buffer.toString('base64')}`, 200, req);
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e, req);
  }
};
