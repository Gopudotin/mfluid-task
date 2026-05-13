const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setup() {
  console.log("Attempting to connect to PostgreSQL...");
  const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: 'postgres' // Connect to default DB first
  });

  try {
    await client.connect();
    console.log("✅ Connected to default PostgreSQL database.");
    
    // Check if pms database exists
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'pms'");
    if (res.rowCount === 0) {
      console.log("Creating database 'pms'...");
      await client.query('CREATE DATABASE pms');
      console.log("✅ Database 'pms' created.");
    } else {
      console.log("✅ Database 'pms' already exists.");
    }
    await client.end();

    // Now connect to the pms database to apply the schema
    console.log("Applying schema to 'pms' database...");
    const pmsClient = new Client({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      password: process.env.DB_PASSWORD || 'postgres',
      port: process.env.DB_PORT || 5432,
      database: 'pms'
    });

    await pmsClient.connect();
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await pmsClient.query(schema);
    console.log("✅ Schema tables applied successfully!");
    await pmsClient.end();

  } catch (err) {
    console.error("❌ Database setup failed:");
    console.error(err.message);
    if (err.message.includes('password authentication failed')) {
      console.error("\n👉 Tip: Update the DB_PASSWORD in backend/.env to match your local PostgreSQL password.");
    }
  }
}

setup();
