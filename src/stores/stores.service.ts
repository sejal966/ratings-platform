import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Store } from './store.entity';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storeRepo: Repository<Store>,
    private usersService: UsersService,
  ) {}

  async create(data: {
    name: string;
    email: string;
    address: string;
    ownerId?: number;
  }): Promise<Store> {
    let owner: User | null = null;

    if (data.ownerId) {
      owner = await this.usersService.findById(data.ownerId);
      if (!owner) throw new NotFoundException('Owner not found');
    }

    const newStore = this.storeRepo.create({
      name: data.name,
      email: data.email,
      address: data.address,
      owner: owner || undefined, // ✅ TypeORM doesn't like null here
    });

    return await this.storeRepo.save(newStore); // ✅ Type-safe save
  }

  async findAll(): Promise<Store[]> {
    return this.storeRepo.find({ relations: ['owner'] });
  }

  async findById(id: number): Promise<Store> {
    const store = await this.storeRepo.findOne({ where: { id }, relations: ['owner'] });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }
}
