import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RatingsService } from '../ratings/ratings.service';

@Controller('stores')
export class StoresController {
  constructor(
    private readonly storesService: StoresService,
    private readonly ratingsService: RatingsService, // 👈 inject RatingsService
  ) {}

  // Admin: create a store
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  createStore(
    @Body()
    body: {
      name: string;
      email: string;
      address: string;
      ownerId?: number;
    },
  ) {
    return this.storesService.create(body);
  }

  // Any logged-in user: list all stores
  @Get()
  @UseGuards(JwtAuthGuard)
  getAllStores() {
    return this.storesService.findAll();
  }

  // Store owner: see users who rated their store (with values)
  @Get(':id/ratings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('store_owner')
  async getStoreRatings(@Req() req, @Param('id') id: string) {
    const ownerUserId = req.user.id; // set by JwtStrategy.validate()
    return this.ratingsService.getRatersForStoreAsOwner(ownerUserId, Number(id));
  }
}
