import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  const email = 'admin@example.com';
  const plainPassword = 'Admin@123';

  // find existing
  const existing = await usersService.findByEmail(email);

  const hashed = await bcrypt.hash(plainPassword, 10);

  if (existing) {
    // Update to ensure correct hash and role
    existing.password = hashed;
    (existing as any).role = 'admin';
    await (usersService as any)['usersRepository'].save(existing);
    console.log('✅ Admin updated:', email);
  } else {
    await usersService.create({
      name: 'Admin User',
      email,
      address: 'Admin Street, HQ',
      password: hashed,
      role: 'admin',
    });
    console.log('✅ Admin created:', email);
  }

  await app.close();
}

bootstrap().catch((e) => {
  console.error('Seed failed:', e);
  process.exit(1);
});
