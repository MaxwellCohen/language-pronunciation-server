const {translate} = require('../common/translate');
const {jsonResponse, errorResponse} = require('../common/http');

// query params text, from, to
// http://localhost:7071/api/translate?text=你好&from=zh-Hans&to=en
module.exports = async function (context, req) {
  try {
    const data = await translate(req.query || {});
    context.res = jsonResponse(data, 200, req);
  } catch (e) {
    context.log(e);
    context.res = errorResponse(e, req);
  }
};
