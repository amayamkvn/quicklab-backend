const { Client } = require('pg');

const client = new Client({
  user: 'postgres',
  password: 'ProjectLab17*',
  host: 'localhost',
  port: 5432,
  database: 'project_lab_db'
});

async function run() {
  try {
    await client.connect();
    const res = await client.query("SELECT id, title, \"routerLink\" FROM menu_items");
    console.table(res.rows);
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

run();
