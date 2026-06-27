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
    const res = await client.query("UPDATE menu_items SET title = $1 WHERE title = $2", ['Catálogos', 'Administrar Catálogos']);
    console.log(res.rowCount + ' row(s) updated in menu_items');
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

run();
