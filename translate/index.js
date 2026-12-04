const {translate} = require('../common/translate');
const {jsonResponse, getRequestParams, withHttpApi} = require('../common/http');

// params: text, from, to (query string or JSON body)
module.exports = withHttpApi(async function (context, req) {
  const data = await translate(getRequestParams(req));
  context.res = jsonResponse(data, 200, req);
});
