const {token} = require('../common/token');
const {jsonResponse, withHttpApi} = require('../common/http');

module.exports = withHttpApi(async function (context, req) {
  const d = await token();
  context.res = jsonResponse({token: d}, 200, req);
});
