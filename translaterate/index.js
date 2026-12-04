const {translaterate} = require('../common/translate');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const data = await translaterate(req.query || {});
    context.res = jsonResponse(data);
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e, e.statusCode === 400 ? 400 : 502);
  }
};
