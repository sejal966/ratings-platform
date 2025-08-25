import { Module } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { RatingsController } from './ratings.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rating } from './rating.entity';
import { Store } from '../stores/store.entity';
import { User } from '../users/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Rating, Store, User]), // repos only; no StoresModule/UsersModule here
  ],
  providers: [RatingsService],
  controllers: [RatingsController],
  exports: [RatingsService], // so StoresModule can inject RatingsService
})
export class RatingsModule {}
