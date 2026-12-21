const server = require('../server.js');
module.exports = (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const routed = url.searchParams.get('path');
    if (routed) req.url = '/api/' + routed;
  } catch {}
  server.emit('request', req, res);
};
