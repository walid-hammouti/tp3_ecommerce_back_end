# WAMD TD-TP 3 - E-Commerce Backend

Student: HAMMOUTI WALID

A beginner-friendly REST API for the e-commerce frontend lab. It stores products and users in MongoDB, provides registration and login, and protects product management endpoints with either a local JWT or, when configured, a verified OAuth2/OpenID Connect token.

## Technologies

- Node.js (LTS) and Express.js
- MongoDB and Mongoose
- bcryptjs for password hashing and jsonwebtoken for local JWTs
- jose for OAuth2/OpenID Connect JWKS verification
- helmet, cors, express-rate-limit, dotenv, and nodemon


## Database models

| Model | Fields |
| --- | --- |
| Product | `name` (required), `description`, `price` (required, >= 0), `category`, `imageUrl`, `stock` (>= 0, defaults to 0), plus timestamps |
| User | `name` (required), `email` (required, unique, lowercase, validated), `passwordHash` (required), plus timestamps |

`passwordHash` is never included in API responses.

## API endpoints

All errors use this shape: `{ "success": false, "message": "...", "errors": [] }`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a user |
| POST | `/api/auth/login` | Public | Log in and receive a JWT |
| GET | `/api/products` | Public | List products |
| GET | `/api/products/:id` | Public | Retrieve one product |
| POST | `/api/products` | Bearer token | Create a product |
| PUT | `/api/products/:id` | Bearer token | Update a product |
| DELETE | `/api/products/:id` | Bearer token | Delete a product |

An invalid MongoDB product ID returns `400`; a valid but unknown ID returns `404`. The API also uses `201`, `401`, `409`, `429`, and `500` as appropriate.

## JWT authentication

1. A user logs in at `POST /api/auth/login` with email and password.
2. The server verifies the bcrypt password hash and returns a time-limited JWT.
3. The client sends it on protected requests as `Authorization: Bearer <token>`.
4. Authentication middleware verifies the JWT with `JWT_SECRET`.
5. A missing, malformed, expired, or invalid token receives `401 Unauthorized`.

The JWT secret is only read from the environment and the server refuses to start without it.

## OAuth2 / OpenID Connect

OAuth token support is optional. Leave `OAUTH_ISSUER`, `OAUTH_AUDIENCE`, and `OAUTH_JWKS_URI` blank to accept local JWTs only. When all three are configured, protected endpoints also accept a provider-signed access or ID token. The API verifies its signature through the provider JWKS and checks issuer and audience with `jose`.

For a user sign-in flow, configure your provider (Google is a common choice) with Authorization Code flow and PKCE. Register your exact redirect URI with the provider. In Postman or Thunder Client, use OAuth 2.0 with these values:

| Setting | Value |
| --- | --- |
| Grant type | Authorization Code (With PKCE) |
| Auth URL | Provider authorization endpoint, e.g. `https://accounts.google.com/o/oauth2/v2/auth` |
| Token URL | Provider token endpoint, e.g. `https://oauth2.googleapis.com/token` |
| Client ID | The OAuth client ID from the provider |
| Client secret | The provider client secret, when required |
| Redirect URI | Exactly the URI registered with the provider (Postman commonly uses `https://oauth.pstmn.io/v1/callback`) |
| Scope | `openid email profile` (plus any provider-required API scopes) |

Set `OAUTH_ISSUER` to the provider issuer, `OAUTH_AUDIENCE` to the client ID/audience expected in the token, and `OAUTH_JWKS_URI` to its JSON Web Key Set URL. For Google OpenID Connect, consult the Google discovery document for the issuer and JWKS URI; copy them exactly.

### Testing Google OAuth/OIDC with Postman

1. In Google Cloud Console, create a **Web application** OAuth client and register this redirect URI exactly: `https://oauth.pstmn.io/v1/callback`.
2. In your local `.env`, configure the API verifier. For Google, the issuer and JWKS URL are fixed; the audience is the Client ID from Google Cloud:

```env
OAUTH_ISSUER=https://accounts.google.com
OAUTH_AUDIENCE=YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com
OAUTH_JWKS_URI=https://www.googleapis.com/oauth2/v3/certs
```

3. Restart the development server after changing `.env` (type `rs` in the nodemon terminal).
4. Import `postman/ecommerce-oauth.postman_collection.json` into Postman. In its **Variables** tab, set `googleClientSecret` as a **Current value** only. Do not save or commit this value.
5. Open **Get Google OIDC token**, select **OAuth 2.0** in the Authorization tab, then choose **Authorization Code (With PKCE)**. Use these values:

| Setting | Value |
| --- | --- |
| Auth URL | `https://accounts.google.com/o/oauth2/v2/auth` |
| Access Token URL | `https://oauth2.googleapis.com/token` |
| Client ID | Your Google OAuth Client ID |
| Client Secret | Your Google OAuth Client Secret (in Postman only) |
| Callback URL | `https://oauth.pstmn.io/v1/callback` |
| Scope | `openid email profile` |
| Client Authentication | Send client credentials in body |

6. Click **Get New Access Token**, complete the Google sign-in, then select **Use Token**. Do not click **Send** on the helper request before obtaining a token; Google returns `Invalid Credentials` when the userinfo request has no access token.
7. Copy the returned Google **ID token** (not the access token) into the `googleIdToken` collection variable. The ID token is a Google-signed JWT. Run **Create product with Google ID token** to verify that the API accepts it.

The API uses `jose` and Google's public JWKS to validate the ID token signature, expiry, issuer, and audience. Google access tokens are intended for Google APIs and are not used as a Bearer token for this lab API.

## Rate limits and security

- `/api/*`: 100 requests per 15 minutes per IP.
- `POST /api/auth/login`: 5 requests per 15 minutes per IP.
- Limits return `429` in the same JSON error format and include standard `RateLimit-*` headers.
- Helmet is enabled and JSON request bodies are limited to 10 KB.
- CORS allows the comma-separated origins in `CORS_ORIGIN` and permits `Authorization` and `Content-Type` headers.
- Set `TRUST_PROXY=true` only when deployment is behind a trusted one-hop reverse proxy, so rate limits can use the originating client IP.

## Install and run

```bash
npm install
cp .env.example .env
# Edit .env with your own MongoDB URI and a long random JWT secret.
npm run dev
```

Use `npm start` to run without nodemon. The app defaults to `http://localhost:3000`.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | Server port (default `3000`) |
| `MONGODB_URI` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes | Private local JWT signing secret |
| `JWT_EXPIRES_IN` | No | JWT lifetime, e.g. `1h` |
| `CORS_ORIGIN` | No | Comma-separated allowed React origins |
| `OAUTH_ISSUER` | No | Expected OAuth/OIDC issuer |
| `OAUTH_AUDIENCE` | No | Expected OAuth/OIDC audience |
| `OAUTH_JWKS_URI` | No | Provider public-key JWKS endpoint |
| `TRUST_PROXY` | No | Set `true` behind a one-hop trusted proxy |

### MongoDB setup

**MongoDB Atlas:** create a free cluster, create a database user, add your current IP address under Network Access, then copy the application connection string into `MONGODB_URI`. Replace its username, password, and database name locally; never commit it.

**MongoDB Community Server:** install and run MongoDB locally, then use a URI such as `mongodb://127.0.0.1:27017/ecommerce_lab`.

## Seed data

After MongoDB is available and `.env` is configured, insert nine sample products:

```bash
npm run seed
```

The seed command clears the existing `products` collection before inserting the sample catalog; it does not affect users.

## Example curl requests

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"securepass123"}'

# Log in and copy data.token from the response
curl -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ada@example.com","password":"securepass123"}'

# Public product list
curl http://localhost:3000/api/products

# Protected product creation
curl -X POST http://localhost:3000/api/products \
  -H 'Authorization: Bearer <TOKEN>' -H 'Content-Type: application/json' \
  -d '{"name":"USB-C Hub","description":"Seven-port hub","price":49.99,"category":"Electronics","imageUrl":"https://example.com/hub.jpg","stock":15}'
```

## Postman

Import `postman/ecommerce-api.postman_collection.json`. The **Login valid** request saves the returned token to the collection `token` variable automatically. After listing or creating a product, set `productId` in the collection variables before running the single-product, update, or delete requests. The collection also includes the required error and repeatable rate-limit requests.

For Google OAuth/OIDC testing, import the separate `postman/ecommerce-oauth.postman_collection.json` collection and follow the Google OAuth/OIDC steps above.
