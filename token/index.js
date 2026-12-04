const {token} = require('../common/token');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context) {
  try {
    const d = await token();
    context.res = jsonResponse({token: d});
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e);
  }
};
