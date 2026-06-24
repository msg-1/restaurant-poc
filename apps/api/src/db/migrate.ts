import dotenv from 'dotenv'
dotenv.config()

import { readFileSync } from 'fs'
import { Client } from 'pg'

// migrate.ts is always run from apps/api via npm script
const sql = readFileSync('./src/db/schema.sql', 'utf8')

async function migrate() {
  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  console.log('Running schema migration…')
  await client.query(sql)
  console.log('Migration complete.')
  await client.end()
}

migrate().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
