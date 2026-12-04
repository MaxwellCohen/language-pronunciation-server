const {token} = require('../common/token');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const d = await token();
    context.res = jsonResponse({token: d}, 200, req);
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e, req);
  }
};
