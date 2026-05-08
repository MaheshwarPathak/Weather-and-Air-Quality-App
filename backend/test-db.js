const { Pool } = require('pg');
const pool = new Pool({
  connectionString: 'postgresql://postgres:password@localhost:5433/weather_saas'
});
pool.connect()
  .then(client => {
    console.log('Connected!');
    client.release();
    process.exit(0);
  })
  .catch(err => {
    console.error('Connection error', err.stack);
    process.exit(1);
  });
