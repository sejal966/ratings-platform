import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { StoresModule } from './stores/stores.module';
import { Rating } from './ratings/rating.entity';
import { User } from './users/user.entity';
import { Store } from './stores/store.entity';
import { RatingsModule } from './ratings/ratings.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'ratings_user',         // match with your PostgreSQL user
      password: 'strongpassword',       // match with your PostgreSQL password
      database: 'ratings_platform',     // match with your created DB
      entities: [User, Store, Rating],          // register entities here
      synchronize: true,                // auto create tables (disable in prod)
    }),
    UsersModule,
    AuthModule,
    StoresModule,
    RatingsModule,
    AdminModule,
  ],
})
export class AppModule {}
