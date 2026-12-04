const {getSpeechEnvVars} = require('./checkEnvVars');
const {requestText} = require('./http');

async function token() {
  const {subscriptionKey, serviceRegion} = getSpeechEnvVars();
  return requestText(`https://${serviceRegion}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': subscriptionKey,
      'Content-type': 'application/json'
    }
  });
}

exports.token = token;
