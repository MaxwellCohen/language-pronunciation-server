const {translaterate} = require('../common/translate');
const {jsonResponse, getRequestParams, withHttpApi} = require('../common/http');

module.exports = withHttpApi(async function (context, req) {
  const data = await translaterate(getRequestParams(req));
  context.res = jsonResponse(data, 200, req);
});
