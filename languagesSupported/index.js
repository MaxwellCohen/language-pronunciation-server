const {getLanguageSupport} = require('../common/translate');
const {jsonResponse, errorResponse} = require('../common/http');

module.exports = async function (context) {
  try {
    const data = await getLanguageSupport();
    context.res = jsonResponse(data);
  } catch (err) {
    context.log(err);
    context.res = errorResponse(err);
  }
};
