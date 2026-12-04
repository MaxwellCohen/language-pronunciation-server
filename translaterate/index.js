const {translaterate} = require('../common/translate');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const data = await translaterate(req.query || {});
    context.res = jsonResponse(data, 200, req);
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e, req);
  }
};
