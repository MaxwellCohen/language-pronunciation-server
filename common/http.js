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

function corsHeaders(extra = {}) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Ocp-Apim-Subscription-Key,Authorization',
    ...extra
  };
}

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return {
    status,
    headers: corsHeaders({
      'Content-Type': 'application/json',
      ...extraHeaders
    }),
    body
  };
}

function textResponse(body, status = 200, extraHeaders = {}) {
  return {
    status,
    headers: corsHeaders(extraHeaders),
    body
  };
}

function errorResponse(err, fallbackStatus = 502) {
  const status = err && err.statusCode && err.statusCode >= 400 && err.statusCode < 600
    ? err.statusCode
    : fallbackStatus;
  const message = (err && err.message) || 'Request failed';
  return jsonResponse({ error: message }, status);
}

exports.requestJson = requestJson;
exports.requestBinary = requestBinary;
exports.requestText = requestText;
exports.corsHeaders = corsHeaders;
exports.jsonResponse = jsonResponse;
exports.textResponse = textResponse;
exports.errorResponse = errorResponse;
