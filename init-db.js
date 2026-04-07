const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function initDb() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  let sql = fs.readFileSync(schemaPath, 'utf8');

  // Strip single-line comments (-- ...) so they don't confuse the parser
  sql = sql.replace(/--[^\n]*/g, '');

  // Strip block comments (/* ... */)
  sql = sql.replace(/\/\*[\s\S]*?\*\//g, '');

  // Collapse excess blank lines left behind by comment removal
  sql = sql.replace(/\n{3,}/g, '\n\n').trim();

  // Connect without specifying a database so we can run CREATE DATABASE
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'event',
    multipleStatements: true
  });

  try {
    await conn.query(sql);
    console.log('[init-db] Schema applied successfully.');
  } finally {
    await conn.end();
  }
}

module.exports = initDb;
