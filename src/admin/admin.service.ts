import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { User } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
import * as bcrypt from 'bcrypt';

type SortOrder = 'ASC' | 'DESC';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Store) private storesRepo: Repository<Store>,
    @InjectRepository(Rating) private ratingsRepo: Repository<Rating>,
  ) {}

  // ===== Dashboard totals =====
  async getTotals() {
    const [users, stores, ratings] = await Promise.all([
      this.usersRepo.count(),
      this.storesRepo.count(),
      this.ratingsRepo.count(),
    ]);
    return { users, stores, ratings };
  }

  // ===== Create user (admin adds any role) =====
  async createUser(data: {
    name: string;
    email: string;
    address?: string;
    password: string;
    role: 'admin' | 'user' | 'store_owner';
  }) {
    const exists = await this.usersRepo.findOne({ where: { email: data.email } });
    if (exists) throw new BadRequestException('Email already exists');

    const password = await bcrypt.hash(data.password, 10);

    const user = this.usersRepo.create({
      name: data.name,
      email: data.email,
      address: data.address || '',
      password,
      role: data.role,
    });
    return this.usersRepo.save(user);
  }

  // ===== Users list with filters/sort/pagination =====
  async listUsers(params: {
    page?: number;
    limit?: number;
    name?: string;
    email?: string;
    address?: string;
    role?: 'admin' | 'user' | 'store_owner';
    sortBy?: 'name' | 'email' | 'address' | 'role' | 'created_at';
    sortOrder?: SortOrder;
  }) {
    const page = Math.max(1, Number(params.page || 1));
    const limit = Math.min(100, Math.max(1, Number(params.limit || 10)));
    const offset = (page - 1) * limit;

    const qb = this.usersRepo.createQueryBuilder('u');

    if (params.name) qb.andWhere('u.name ILIKE :name', { name: `%${params.name}%` });
    if (params.email) qb.andWhere('u.email ILIKE :email', { email: `%${params.email}%` });
    if (params.address) qb.andWhere('u.address ILIKE :address', { address: `%${params.address}%` });
    if (params.role) qb.andWhere('u.role = :role', { role: params.role });

    const sortByMap: Record<string, string> = {
      name: 'u.name',
      email: 'u.email',
      address: 'u.address',
      role: 'u.role',
      created_at: 'u.created_at',
    };
    const sortBy = params.sortBy && sortByMap[params.sortBy] ? sortByMap[params.sortBy] : 'u.created_at';
    const sortOrder: SortOrder = params.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    const [data, total] = await Promise.all([
      qb.orderBy(sortBy, sortOrder).offset(offset).limit(limit).getMany(),
      qb.clone().getCount(),
    ]);

    // hide password
    const safe = data.map(({ password, ...rest }) => rest);
    return { data: safe, page, limit, total };
  }

  // ===== User details (if store_owner, include rating info) =====
  async getUserDetails(id: number) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    const base = { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role };

    if (user.role !== 'store_owner') {
      return base;
    }

    // store owner: list owned stores and their averages
    const stores = await this.storesRepo.find({ where: { owner: { id: user.id } } });

    if (!stores.length) {
      return { ...base, stores: [], ownerStoreAverageRating: 0 };
    }

    const storeIds = stores.map(s => s.id);
    const rows = await this.ratingsRepo
      .createQueryBuilder('r')
      .select('r.store_id', 'store_id')
      .addSelect('AVG(r.value)', 'avg')
      .where('r.store_id IN (:...storeIds)', { storeIds })
      .groupBy('r.store_id')
      .getRawMany<{ store_id: number; avg: string }>();

    const avgMap = new Map<number, number>();
    rows.forEach(r => avgMap.set(Number(r.store_id), Number(r.avg)));

    const storesWithAvg = stores.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      average: avgMap.get(s.id) ?? 0,
    }));

    // owner-level average (avg of store averages)
    const ownerStoreAverageRating =
      storesWithAvg.length ? storesWithAvg.reduce((a, b) => a + b.average, 0) / storesWithAvg.length : 0;

    return { ...base, stores: storesWithAvg, ownerStoreAverageRating };
  }

  // ===== Stores list with average rating + filters/sort/pagination =====
  async listStores(params: {
    page?: number;
    limit?: number;
    name?: string;
    email?: string;
    address?: string;
    sortBy?: 'name' | 'email' | 'address' | 'average' | 'created_at';
    sortOrder?: SortOrder;
  }) {
    const page = Math.max(1, Number(params.page || 1));
    const limit = Math.min(100, Math.max(1, Number(params.limit || 10)));
    const offset = (page - 1) * limit;

    // Base query with average
    const qb = this.storesRepo
      .createQueryBuilder('s')
      .leftJoin('s.owner', 'owner')
      .leftJoin(Rating, 'r', 'r.store_id = s.id')
      .select([
        's.id AS id',
        's.name AS name',
        's.email AS email',
        's.address AS address',
        'owner.id AS owner_id',
        'owner.name AS owner_name',
      ])
      .addSelect('COALESCE(AVG(r.value), 0)', 'average')
      .groupBy('s.id')
      .addGroupBy('owner.id')
      .addGroupBy('owner.name');

    if (params.name) qb.andWhere('s.name ILIKE :name', { name: `%${params.name}%` });
    if (params.email) qb.andWhere('s.email ILIKE :email', { email: `%${params.email}%` });
    if (params.address) qb.andWhere('s.address ILIKE :address', { address: `%${params.address}%` });

    const sortBy = (params.sortBy || 'created_at');
    const sortOrder: SortOrder = params.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // created_at isn't selected; default to name for list sorting if created_at requested
    const sortMap: Record<string, string> = {
      name: 's.name',
      email: 's.email',
      address: 's.address',
      average: 'average',
      created_at: 's.name',
    };
    const sortExpr = sortMap[sortBy] || 's.name';

    qb.orderBy(sortExpr, sortOrder).offset(offset).limit(limit);

    const dataRaw = await qb.getRawMany<{
      id: number;
      name: string;
      email: string;
      address: string;
      owner_id: number | null;
      owner_name: string | null;
      average: string;
    }>();

    const data = dataRaw.map(r => ({
      id: Number(r.id),
      name: r.name,
      email: r.email,
      address: r.address,
      owner: r.owner_id ? { id: Number(r.owner_id), name: r.owner_name } : null,
      average: r.average ? Number(r.average) : 0,
    }));

    // total count (apply the same filters without grouping)
    const countQb = this.storesRepo.createQueryBuilder('s');
    if (params.name) countQb.andWhere('s.name ILIKE :name', { name: `%${params.name}%` });
    if (params.email) countQb.andWhere('s.email ILIKE :email', { email: `%${params.email}%` });
    if (params.address) countQb.andWhere('s.address ILIKE :address', { address: `%${params.address}%` });
    const total = await countQb.getCount();

    return { data, page, limit, total };
  }
}
