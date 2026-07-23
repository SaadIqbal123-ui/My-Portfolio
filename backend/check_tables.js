const { initPool, query } = require('./db');

async function check() {
  await initPool();
  const tables = await query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
  console.log('TABLES IN DB:', tables.rows);
  
  for (let t of tables.rows) {
    const cols = await query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name='${t.table_name}'`);
    console.log(`COLUMNS FOR ${t.table_name}:`, cols.rows);
  }
  process.exit(0);
}

check().catch(console.error);
