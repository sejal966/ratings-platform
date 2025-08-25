import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({ where: { email } });
  }
  async findById(id: number): Promise<User | null> {
  return await this.usersRepository.findOne({ where: { id } });
}

  async create(userData: {
    name: string;
    email: string;
    address: string;
    password: string;
    role: 'user' | 'admin' | 'store_owner';
  }): Promise<User> {
    const user = this.usersRepository.create(userData);
    return await this.usersRepository.save(user);
  }
}
