const fs = require('node:fs');
const {Client} = require('pg');
async function migrate() {
  const api = new URL(process.env.SUPABASE_URL);
  const ref = api.hostname.split('.')[0];
  const uri = new URL(process.env.POSTGRES_URL);
  if (api.hostname !== ref + '.supabase.co' ||
      !(uri.hostname === 'db.' + api.hostname ||
        (uri.hostname.endsWith('.pooler.supabase.com') && uri.username === 'postgres.' + ref))) {
    throw new Error('Project mismatch');
  }
  const db = new Client({connectionString: uri.href, connectionTimeoutMillis: 10000});
  await db.connect();
  try {
    await db.query('begin');
    await db.query("set local lock_timeout = '4s'");
    await db.query(fs.readFileSync('scripts/admin-products-schema.sql', 'utf8'));
    await db.query("notify pgrst, 'reload schema'");
    await db.query('commit');
    console.log('Product schema installed');
  } finally { await db.end(); }
}
if (process.env.VERCEL_ENV === 'production') migrate().catch(e => {
  console.error('Catalog migration failed', e.code || (e.message === 'Project mismatch' ? e.message : e.name));
  process.exitCode = 1;
});
