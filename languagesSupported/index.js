const {getLanguageSupport} = require('../common/translate');
const {jsonResponse, withHttpApi} = require('../common/http');

module.exports = withHttpApi(async function (context, req) {
  const data = await getLanguageSupport();
  context.res = jsonResponse(data, 200, req);
});
