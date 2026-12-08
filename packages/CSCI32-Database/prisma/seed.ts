import 'dotenv/config'
import { prisma } from '../src/client.js'
import { seedPermissions } from './seeders/seedPermissions.js'
import { seedRoles } from './seeders/seedRoles.js'
import { seedUsers } from './seeders/seedUsers.js'

async function main() {
  console.log('🌱 Starting database seed...')

  await seedPermissions(prisma)
  await seedRoles(prisma)
  await seedUsers(prisma)

  console.log('✅ All seeds completed successfully!')
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('❌ Seed error:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
