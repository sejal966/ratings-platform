import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt'; // ✅ Import bcrypt
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(userData: {
    name: string;
    email: string;
    address: string;
    password: string;
  }): Promise<Omit<User, 'password'>> {
    const existingUser = await this.usersService.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const newUser = await this.usersService.create({
      name: userData.name,
      email: userData.email,
      address: userData.address,
      password: hashedPassword,
      role: 'user',
    });

    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  async login(email: string, password: string): Promise<{
    access_token: string;
    user: { id: number; name: string; email: string; role: string };
  }> {
    const user = await this.usersService.findByEmail(email);

    if (!user) {
        console.log('User not found');
      throw new UnauthorizedException('Invalid credentials (user not found)');
    }
    console.log('Found user:', user.email);
  console.log('Hashed password in DB:', user.password);


    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        
      throw new UnauthorizedException('Invalid credentials (wrong password)');
    }

    const token = this.jwtService.sign({
      sub: user.id,
      role: user.role,
    });

    return {
      access_token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
