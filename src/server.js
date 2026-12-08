require('dotenv').config();
const app = require('./app');
const connectDatabase = require('./config/db');
const { validateEnv } = require('./config/env');

async function startServer() {
  validateEnv();
  await connectDatabase(process.env.MONGODB_URI);
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`Server listening on port ${port}`));
}

startServer().catch((error) => { console.error(`Failed to start server: ${error.message}`); process.exit(1); });
