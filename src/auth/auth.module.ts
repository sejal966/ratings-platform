import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module'; // ✅ make sure this is correct path
import { JwtModule } from '@nestjs/jwt';              // ✅ FIX: this was missing
import { JwtStrategy } from './jwt.strategy';         // ✅ include strategy if you have it

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: 'jwt-secret-key',  // use env variable in production
      signOptions: { expiresIn: '1d' },
    }),
  ],
  providers: [AuthService, JwtStrategy], // add JwtStrategy if created
  controllers: [AuthController],
})
export class AuthModule {}
