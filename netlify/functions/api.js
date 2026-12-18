const serverless = require('serverless-http');
const app = require('../../server/app');

const serverlessHandler = serverless(app, {
  binary: [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/octet-stream',
    'multipart/form-data'
  ],
  request(req) {
    if (req.url && req.url.startsWith('/.netlify/functions/api')) {
      req.url = req.url.replace(/^\/\.netlify\/functions\/api/, '/api');
    }
  }
});

module.exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  if (event.path && event.path.startsWith('/.netlify/functions/api')) {
    event.path = event.path.replace(/^\/\.netlify\/functions\/api/, '/api');
  }
  if (event.rawUrl && event.rawUrl.includes('/.netlify/functions/api')) {
    event.rawUrl = event.rawUrl.replace('/.netlify/functions/api', '/api');
  }
  return serverlessHandler(event, context);
};
