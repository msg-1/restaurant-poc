import dotenv from 'dotenv'
dotenv.config()

import { Client } from 'pg'
import bcrypt from 'bcryptjs'
import { v4 as uuid } from 'uuid'

async function seed() {
  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  console.log('Seeding demo restaurant...')

  // Restaurant
  const restaurantId = uuid()
  await client.query(
    `INSERT INTO restaurants (id, name, description, address, phone)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT DO NOTHING`,
    [
      restaurantId,
      'The Demo Kitchen',
      'A modern restaurant with an Instagram-style digital menu',
      '42 Food Street, Bangalore',
      '+91 98765 43210',
    ]
  )

  // Owner account
  const passwordHash = await bcrypt.hash('demo123', 10)
  await client.query(
    `INSERT INTO restaurant_users (restaurant_id, name, email, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (email) DO NOTHING`,
    [restaurantId, 'Demo Owner', 'owner@demo.com', passwordHash, 'owner']
  )

  // Categories
  const categories = ['Starters', 'Main Course', 'Desserts', 'Beverages']
  const categoryIds: string[] = []
  for (let i = 0; i < categories.length; i++) {
    const catId = uuid()
    categoryIds.push(catId)
    await client.query(
      `INSERT INTO categories (id, restaurant_id, name, display_order)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [catId, restaurantId, categories[i]!, i]
    )
  }

  // Menu items
  const menuItems = [
    { name: 'Crispy Calamari',      description: 'Golden fried squid rings with aioli dip',               price: 299, categoryIdx: 0, featured: true  },
    { name: 'Bruschetta',           description: 'Toasted bread with fresh tomato, basil and olive oil',   price: 199, categoryIdx: 0, featured: false },
    { name: 'Grilled Chicken',      description: 'Herb-marinated chicken breast with seasonal vegetables', price: 549, categoryIdx: 1, featured: true  },
    { name: 'Pasta Arrabbiata',     description: 'Penne with spicy tomato sauce and fresh herbs',          price: 399, categoryIdx: 1, featured: false },
    { name: 'Paneer Tikka',         description: 'Chargrilled cottage cheese with smoky spices',           price: 349, categoryIdx: 1, featured: true  },
    { name: 'Chocolate Lava Cake',  description: 'Warm chocolate cake with molten centre and ice cream',   price: 249, categoryIdx: 2, featured: false },
    { name: 'Mango Panna Cotta',    description: 'Silky Italian dessert with fresh mango coulis',          price: 199, categoryIdx: 2, featured: false },
    { name: 'Fresh Lime Soda',      description: 'Sweet, salt or masala — your choice',                    price:  79, categoryIdx: 3, featured: false },
    { name: 'Cold Brew Coffee',     description: 'Slow-steeped for 18 hours, served over ice',             price: 149, categoryIdx: 3, featured: false },
  ]

  for (const item of menuItems) {
    await client.query(
      `INSERT INTO menu_items (restaurant_id, category_id, name, description, price, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT DO NOTHING`,
      [restaurantId, categoryIds[item.categoryIdx]!, item.name, item.description, item.price, item.featured]
    )
  }

  // Tables with QR tokens
  for (let i = 1; i <= 6; i++) {
    const qrToken = uuid()
    await client.query(
      `INSERT INTO tables (restaurant_id, table_number, qr_code_token, capacity)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [restaurantId, `T${i}`, qrToken, 4]
    )
    console.log(`  Table T${i}  →  QR token: ${qrToken}`)
  }

  console.log('\nSeed complete.')
  console.log(`Restaurant ID : ${restaurantId}`)
  console.log('Staff login   : owner@demo.com / demo123')
  await client.end()
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
