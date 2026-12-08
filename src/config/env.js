const required = ['MONGODB_URI', 'JWT_SECRET'];

function validateEnv() {
  const missing = required.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing required environment variable(s): ${missing.join(', ')}. Create a .env file from .env.example.`);
  }
}

function oauthIsConfigured() {
  return Boolean(process.env.OAUTH_ISSUER && process.env.OAUTH_AUDIENCE && process.env.OAUTH_JWKS_URI);
}

module.exports = { validateEnv, oauthIsConfigured };
