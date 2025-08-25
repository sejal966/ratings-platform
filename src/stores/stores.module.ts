import { Module } from '@nestjs/common';
import { StoresService } from './stores.service';
import { StoresController } from './stores.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Store } from './store.entity';
import { UsersModule } from '../users/users.module';
import { RatingsModule } from '../ratings/ratings.module'; // 👈 import RatingsModule to inject RatingsService

@Module({
  imports: [
    TypeOrmModule.forFeature([Store]),
    UsersModule,
    RatingsModule, // 👈 needed for RatingsService
  ],
  providers: [StoresService],
  controllers: [StoresController],
  exports: [StoresService],
})
export class StoresModule {}
