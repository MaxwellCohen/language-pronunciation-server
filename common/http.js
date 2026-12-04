function getAllowedOrigins() {
  return String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function requestOrigin(req) {
  if (!req || !req.headers) {
    return undefined;
  }
  return req.headers.origin || req.headers.Origin;
}

function corsHeaders(req, extra = {}) {
  const headers = {...extra};
  const origin = requestOrigin(req);
  const allowedOrigins = getAllowedOrigins();

  if (origin && allowedOrigins.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type,Ocp-Apim-Subscription-Key,Authorization';
    headers.Vary = 'Origin';
  }

  return headers;
}

function createClientError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.expose = true;
  return error;
}

function statusFromError(err, fallbackStatus = 502) {
  if (err && err.statusCode && err.statusCode >= 400 && err.statusCode < 600) {
    return err.statusCode;
  }
  return fallbackStatus;
}

function publicErrorMessage(err, status) {
  if (err && err.expose && err.message) {
    return err.message;
  }
  if (status === 400) {
    return 'Bad request';
  }
  if (status === 404) {
    return 'Not found';
  }
  return 'Upstream request failed';
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch (err) {
      body = text;
    }
  }

  if (!response.ok) {
    const detail = typeof body === 'string' ? body : JSON.stringify(body);
    const error = new Error(`Request failed (${response.status}): ${detail || response.statusText}`);
    error.statusCode = response.status;
    error.body = body;
    throw error;
  }

  return body;
}

async function requestBinary(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`Request failed (${response.status}): ${detail || response.statusText}`);
    error.statusCode = response.status;
    throw error;
  }
  return Buffer.from(await response.arrayBuffer());
}

async function requestText(url, options = {}) {
  const response = await fetch(url, options);
  const text = await response.text();
  if (!response.ok) {
    const error = new Error(`Request failed (${response.status}): ${text || response.statusText}`);
    error.statusCode = response.status;
    throw error;
  }
  return text;
}

function jsonResponse(body, status = 200, req, extraHeaders = {}) {
  return {
    status,
    headers: corsHeaders(req, {
      'Content-Type': 'application/json',
      ...extraHeaders
    }),
    body
  };
}

function textResponse(body, status = 200, req, extraHeaders = {}) {
  return {
    status,
    headers: corsHeaders(req, extraHeaders),
    body
  };
}

function errorResponse(err, req, fallbackStatus = 502) {
  const status = statusFromError(err, fallbackStatus);
  return jsonResponse({error: publicErrorMessage(err, status)}, status, req);
}

function getRequestParams(req) {
  const query = (req && req.query) || {};
  const body = req && req.body;
  const bodyObject = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  return {...query, ...bodyObject};
}

function maxTextLength() {
  const configured = Number(process.env.MAX_TEXT_LENGTH);
  return Number.isFinite(configured) && configured > 0 ? configured : 1000;
}

function ensureTextLength(text) {
  const max = maxTextLength();
  if (typeof text === 'string' && text.length > max) {
    throw createClientError(`Text exceeds maximum length of ${max} characters`);
  }
  return text;
}

function withHttpApi(handler) {
  return async function wrappedHandler(context, req) {
    const request = req || context.req;
    if (request && String(request.method || '').toUpperCase() === 'OPTIONS') {
      context.res = {
        status: 204,
        headers: corsHeaders(request)
      };
      return;
    }

    try {
      await handler(context, request);
    } catch (err) {
      context.log(err);
      context.res = errorResponse(err, request);
    }
  };
}

exports.getAllowedOrigins = getAllowedOrigins;
exports.requestOrigin = requestOrigin;
exports.createClientError = createClientError;
exports.requestJson = requestJson;
exports.requestBinary = requestBinary;
exports.requestText = requestText;
exports.corsHeaders = corsHeaders;
exports.jsonResponse = jsonResponse;
exports.textResponse = textResponse;
exports.errorResponse = errorResponse;
exports.publicErrorMessage = publicErrorMessage;
exports.getRequestParams = getRequestParams;
exports.maxTextLength = maxTextLength;
exports.ensureTextLength = ensureTextLength;
exports.withHttpApi = withHttpApi;
