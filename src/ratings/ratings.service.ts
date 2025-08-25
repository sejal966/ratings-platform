import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Rating } from './rating.entity';
import { Repository } from 'typeorm';
import { Store } from '../stores/store.entity';
import { User } from '../users/user.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  /**
   * Upsert a rating: if the user already rated the store, update it; otherwise create a new row.
   */
  async upsert(userId: number, storeId: number, value: number) {
    if (value < 1 || value > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    const store = await this.storeRepo.findOne({ where: { id: storeId } });
    if (!store) throw new NotFoundException('Store not found');

    // Does a rating already exist?
    let rating = await this.ratingRepo.findOne({
      where: { user: { id: userId }, store: { id: storeId } },
      relations: ['user', 'store'],
    });

    if (rating) {
      rating.value = value;
    } else {
      const user = await this.userRepo.findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException('User not found');

      rating = this.ratingRepo.create({
        user,
        store,
        value,
      });
    }
    return this.ratingRepo.save(rating);
  }

  async getUserRatingForStore(userId: number, storeId: number) {
    const rating = await this.ratingRepo.findOne({
      where: { user: { id: userId }, store: { id: storeId } },
      relations: ['store'],
    });
    return rating ? { storeId, value: rating.value, id: rating.id } : null;
  }

  async getAverageForStore(storeId: number) {
  // Use a join on the relation (so we don't depend on the physical column name)
  const row = await this.ratingRepo
    .createQueryBuilder('r')
    .innerJoin('r.store', 's')
    .where('s.id = :storeId', { storeId })
    .select('AVG(r.value)', 'avg')
    .getRawOne<{ avg: string | null }>(); // may be undefined, and avg may be null

  // row can be undefined, and avg can be null → handle both
  const average = row?.avg ? Number(row.avg) : 0;

  return { storeId, average };
}


  /**
   * For Store Owners: list users who rated their store (with values).
   * We’ll also assert ownership before returning.
   */
  async getRatersForStoreAsOwner(ownerUserId: number, storeId: number) {
    const store = await this.storeRepo.findOne({ where: { id: storeId }, relations: ['owner'] });
    if (!store) throw new NotFoundException('Store not found');
    if (!store.owner || store.owner.id !== ownerUserId) {
      throw new ForbiddenException('You are not the owner of this store');
    }

    const rows = await this.ratingRepo.find({
      where: { store: { id: storeId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });

    return rows.map((r) => ({
      ratingId: r.id,
      value: r.value,
      user: { id: r.user.id, name: r.user.name, email: r.user.email },
      createdAt: r.createdAt,
    }));
  }
}
