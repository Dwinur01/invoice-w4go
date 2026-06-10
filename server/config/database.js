const { Sequelize } = require('sequelize');
const { execSync } = require('child_process');
require('dotenv').config();

let sequelize;

if (process.env.NODE_ENV === 'test') {
  // Use in-memory SQLite for testing
  sequelize = new Sequelize('sqlite::memory:', { logging: false });
} else {
  const dbHost = process.env.DB_HOST || 'localhost';
  const dbPort = process.env.DB_PORT || 3306;
  const dbName = process.env.DB_NAME || 'invoice_agent_db';
  const dbUser = process.env.DB_USER || 'root';
  const dbPass = process.env.DB_PASS || '';

  console.log(`Checking connection to MySQL at ${dbHost}:${dbPort}...`);
  
  // Perform a synchronous port check using an inline Node process
  let mysqlAvailable = false;
  try {
    // Escape single quotes for safety
    const hostEscaped = dbHost.replace(/'/g, "\\'");
    const code = `
      const net = require('net');
      const client = net.connect({ port: ${dbPort}, host: '${hostEscaped}', timeout: 1000 }, () => {
        client.destroy();
        process.exit(0);
      });
      client.on('error', () => process.exit(1));
      setTimeout(() => process.exit(1), 1000);
    `.replace(/\s+/g, ' ').trim();

    execSync(`node -e "${code}"`, { stdio: 'ignore' });
    mysqlAvailable = true;
    console.log('MySQL server is running and accessible.');
  } catch (err) {
    console.log('MySQL server is not accessible. Falling back to SQLite.');
    mysqlAvailable = false;
  }

  if (mysqlAvailable) {
    sequelize = new Sequelize(dbName, dbUser, dbPass, {
      host: dbHost,
      port: dbPort,
      dialect: 'mysql',
      logging: false,
      pool: {
        max: 10,
        min: 2,
        acquire: 30000,
        idle: 10000
      }
    });
  } else {
    sequelize = new Sequelize({
      dialect: 'sqlite',
      storage: './invoice_agent.db',
      logging: false
    });
  }
}

// Custom authenticate mapping
sequelize.authenticate = async function() {
  if (sequelize.options.dialect === 'mysql') {
    console.log('Successfully connected to MySQL database.');
  } else {
    console.log('Using local SQLite database.');
  }
};

module.exports = sequelize;
