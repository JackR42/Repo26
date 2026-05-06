const sql = require('mssql');

const config = {
  server: process.env.DB_HOST || 'sqlserver',
  port: Number(process.env.DB_PORT || 1433),
  database: process.env.DB_NAME || 'DB42',
  user: process.env.DB_USER || 'sa',
  password: process.env.SA_PASSWORD,
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 15000,
  requestTimeout: 15000,
};

let pool;
let connectPromise;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function getPool() {
  if (!config.password) {
    throw new Error('Missing SA_PASSWORD. Set it in environment or .devcontainer/.env.');
  }

  if (pool && pool.connected) {
    return pool;
  }

  if (!connectPromise) {
    connectPromise = (async () => {
      let lastError;

      for (let attempt = 1; attempt <= 10; attempt += 1) {
        try {
          pool = await new sql.ConnectionPool(config).connect();
          pool.on('error', () => {
            pool = null;
          });
          return pool;
        } catch (err) {
          lastError = err;
          if (attempt < 10) {
            await delay(2000);
          }
        }
      }

      throw new Error(
        `Could not connect to SQL Server at ${config.server}:${config.port} after retries. ${lastError?.message || ''}`
      );
    })().finally(() => {
      connectPromise = null;
    });
  }

  return connectPromise;
}

module.exports = { getPool, sql };
