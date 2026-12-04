const xmlbuilder = require('xmlbuilder');
const {getSpeechEnvVars} = require('./checkEnvVars');
const {requestBinary, requestJson, createClientError, ensureTextLength} = require('./http');

function speechHeaders(extra = {}) {
  const {subscriptionKey} = getSpeechEnvVars();
  return {
    'Ocp-Apim-Subscription-Key': subscriptionKey,
    'User-Agent': 'language-pronunciation-server',
    ...extra
  };
}

function speechBaseUrl() {
  const {serviceRegion} = getSpeechEnvVars();
  return `https://${serviceRegion}.tts.speech.microsoft.com/`;
}

async function tts(text, lang, voice) {
  if (!text || !lang || !voice) {
    throw createClientError('Missing required TTS parameters: text, lang, voice');
  }
  ensureTextLength(text);

  const xml_body = xmlbuilder.create('speak')
    .att('version', '1.0')
    .att('xml:lang', lang)
    .ele('voice')
    .att('xml:lang', lang)
    .att('name', voice)
    .txt(text)
    .end();
  const body = xml_body.toString();

  return requestBinary(`${speechBaseUrl()}cognitiveservices/v1`, {
    method: 'POST',
    headers: speechHeaders({
      'cache-control': 'no-cache',
      'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm',
      'Content-Type': 'application/ssml+xml'
    }),
    body
  });
}

async function ttsVoices() {
  return requestJson(`${speechBaseUrl()}cognitiveservices/voices/list`, {
    method: 'GET',
    headers: speechHeaders({
      'Content-Type': 'application/json'
    })
  });
}

exports.ttsVoices = ttsVoices;
exports.tts = tts;
