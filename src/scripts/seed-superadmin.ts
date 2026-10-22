import 'dotenv/config';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { UserEntity } from '../users/users.entity';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { Status } from '../_common/enums/Status.enum';

/**
 * CLI Script to safely seed or create a Super-Admin user directly via code/terminal.
 * Usage:
 *   npx ts-node src/scripts/seed-superadmin.ts [email] [password] [fullName]
 *
 * Example:
 *   npx ts-node src/scripts/seed-superadmin.ts root@platform.com MyRootPass123! "Platform Super Admin"
 */
async function main() {
  const args = process.argv.slice(2);
  const email = args[0] || process.env.SUPER_ADMIN_EMAIL || 'admin@platform.com';
  const password = args[1] || process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!';
  const fullName = args[2] || process.env.SUPER_ADMIN_NAME || 'Platform Super Admin';

  console.log(`\n👑 Seeding Super-Admin user: ${email}...`);

  const dataSource = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'waas_platform_db',
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
    entities: [UserEntity],
    synchronize: false,
  });

  await dataSource.initialize();
  const userRepo = dataSource.getRepository(UserEntity);

  try {
    const existing = await userRepo.findOne({ where: { email } });
    const passwordHash = await bcrypt.hash(password, 10);

    if (existing) {
      existing.fullName = fullName;
      existing.passwordHash = passwordHash;
      existing.role = UserRoles.SUPER_ADMIN;
      existing.status = Status.ACTIVE;
      existing.tenantSubdomain = undefined;
      await userRepo.save(existing);
      console.log(`✅ Existing user (${email}) updated to Super-Admin.`);
    } else {
      const newUser = userRepo.create({
        fullName,
        email,
        passwordHash,
        role: UserRoles.SUPER_ADMIN,
        status: Status.ACTIVE,
      });
      await userRepo.save(newUser);
      console.log(`✅ New Super-Admin created successfully: ${email}`);
    }

    console.log(`\nCredentials:`);
    console.log(`  E-Posta: ${email}`);
    console.log(`  Rol:     SUPER_ADMIN`);
    console.log(`  Durum:   ACTIVE\n`);
  } catch (error) {
    console.error('❌ Failed to seed super-admin:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

main();
