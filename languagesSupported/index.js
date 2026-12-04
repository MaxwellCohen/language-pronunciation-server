const {getLanguageSupport} = require('../common/translate');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context, req) {
  try {
    const data = await getLanguageSupport();
    context.res = jsonResponse(data, 200, req);
  } catch (err) {
    context.log(err);
    context.res = errorResponse(err, req);
  }
};
