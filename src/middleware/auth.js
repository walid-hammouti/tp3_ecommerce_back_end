const jwt = require('jsonwebtoken');
const { createRemoteJWKSet, jwtVerify } = require('jose');
const { oauthIsConfigured } = require('../config/env');

let remoteJwks;
function getRemoteJwks() {
  if (!remoteJwks) remoteJwks = createRemoteJWKSet(new URL(process.env.OAUTH_JWKS_URI));
  return remoteJwks;
}

async function authenticate(req, res, next) {
  const header = req.get('Authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token is required.', errors: [] });
  }
  const token = header.slice(7).trim();
  if (!token) return res.status(401).json({ success: false, message: 'Authentication token is invalid.', errors: [] });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (_localError) {
    if (!oauthIsConfigured()) {
      return res.status(401).json({ success: false, message: 'Authentication token is invalid or expired.', errors: [] });
    }
    try {
      const { payload } = await jwtVerify(token, getRemoteJwks(), {
        issuer: process.env.OAUTH_ISSUER,
        audience: process.env.OAUTH_AUDIENCE
      });
      req.user = payload;
      return next();
    } catch (_oauthError) {
      return res.status(401).json({ success: false, message: 'Authentication token is invalid or expired.', errors: [] });
    }
  }
}

module.exports = authenticate;
