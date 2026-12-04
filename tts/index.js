const {tts} = require('../common/TTS');
const {textResponse, errorResponse, jsonResponse} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const text = req.query && req.query.text;
    const lang = req.query && req.query.lang;
    const voice = req.query && req.query.voice;

    if (!text || !lang || !voice) {
      context.res = jsonResponse({
        error: 'Missing required query params: text, lang, voice'
      }, 400);
      return;
    }

    const buffer = await tts(text, lang, voice);
    context.res = textResponse(`data:audio/wav;base64,${buffer.toString('base64')}`);
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e, e.statusCode === 400 ? 400 : 502);
  }
};
