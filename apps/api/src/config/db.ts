import { Pool } from 'pg'

let _pool: Pool | undefined

function getPool(): Pool {
  if (!_pool) {
    _pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })
  }
  return _pool
}

// Proxy so callers get the full Pool type without changes
export const db = new Proxy({} as Pool, {
  get(_, prop) {
    const pool = getPool()
    const val = Reflect.get(pool, prop, pool)
    return typeof val === 'function' ? (val as Function).bind(pool) : val
  },
})
