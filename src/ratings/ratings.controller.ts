import { Body, Controller, Get, Post, Query, UseGuards, Req, Param } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('ratings')
@UseGuards(JwtAuthGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  /**
   * Normal user submits or updates a rating (upsert).
   */
  @Post()
  @UseGuards(RolesGuard)
  @Roles('user') // Only normal users can rate (per requirements)
  async upsert(@Req() req, @Body() dto: CreateRatingDto) {
    const userId = req.user.id;
    return this.ratingsService.upsert(userId, dto.storeId, dto.value);
  }

  /**
   * Get the current user's rating for a specific store.
   * /ratings/my?storeId=1
   */
  @Get('my')
  async myRating(@Req() req, @Query('storeId') storeId: string) {
    const userId = req.user.id;
    return this.ratingsService.getUserRatingForStore(userId, Number(storeId));
  }

  /**
   * Get average rating for a store (any logged-in user).
   */
  @Get('store/:storeId/average')
  async avg(@Param('storeId') storeId: string) {
    return this.ratingsService.getAverageForStore(Number(storeId));
  }
}
