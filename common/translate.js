const {v4: uuidv4} = require('uuid');
const {getTranslateEnvVars} = require('./checkEnvVars');
const {requestJson} = require('./http');

function pathAt(value, path, fallback = null) {
  return path.split('.').reduce((current, key) => {
    if (current == null) {
      return fallback;
    }
    const next = current[key];
    return next === undefined ? fallback : next;
  }, value);
}

function translatorHeaders(subscriptionKey) {
  return {
    'Ocp-Apim-Subscription-Key': subscriptionKey,
    'Content-type': 'application/json',
    'X-ClientTraceId': uuidv4()
  };
}

function buildUrl(endpoint, path, query) {
  const base = endpoint.endsWith('/') ? endpoint : `${endpoint}/`;
  const url = new URL(path, base);
  Object.entries(query).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, item));
    } else if (value !== undefined && value !== null) {
      url.searchParams.set(key, value);
    }
  });
  return url.toString();
}

async function translaterate({text, language, fromScript, toScript}) {
  const {endpoint, subscriptionKey} = getTranslateEnvVars();
  if (!text || !language || !fromScript || !toScript) {
    const error = new Error('Missing required query params: text, language, fromScript, toScript');
    error.statusCode = 400;
    throw error;
  }

  const data = await requestJson(buildUrl(endpoint, 'transliterate', {
    'api-version': '3.0',
    language,
    fromScript,
    toScript
  }), {
    method: 'POST',
    headers: translatorHeaders(subscriptionKey),
    body: JSON.stringify([{text}])
  });

  return {
    transliteration: pathAt(data, '0.text')
  };
}

async function translate({text, from, to}) {
  const {endpoint, subscriptionKey} = getTranslateEnvVars();
  if (!text || !from || !to) {
    const error = new Error('Missing required query params: text, from, to');
    error.statusCode = 400;
    throw error;
  }

  const data = await requestJson(buildUrl(endpoint, 'translate', {
    'api-version': '3.0',
    from,
    to: [from, to],
    toScript: ['Latn', 'Latn']
  }), {
    method: 'POST',
    headers: translatorHeaders(subscriptionKey),
    body: JSON.stringify([{text}])
  });

  return {
    text: pathAt(data, '0.translations.0.text'),
    textTransliteration: pathAt(data, '0.translations.0.transliteration.text'),
    translation: pathAt(data, '0.translations.1.text'),
    translationTransliteration: pathAt(data, '0.translations.1.transliteration.text')
  };
}

async function getLanguageSupport() {
  const {endpoint, subscriptionKey} = getTranslateEnvVars();
  return requestJson(buildUrl(endpoint, 'languages', {
    'api-version': '3.0'
  }), {
    method: 'GET',
    headers: translatorHeaders(subscriptionKey)
  });
}

exports.getTranslateEnvVars = getTranslateEnvVars;
exports.translate = translate;
exports.getLanguageSupport = getLanguageSupport;
exports.translaterate = translaterate;
exports.pathAt = pathAt;
