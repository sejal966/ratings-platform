import { Controller, Get, Post, Body, Query, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // Dashboard totals
  @Get('dashboard')
  getDashboard() {
    return this.adminService.getTotals();
  }

  // Create user (admin can add admin/user/store_owner)
  @Post('users')
  createUser(@Body() body: CreateUserDto) {
    return this.adminService.createUser(body);
  }

  // List users with filters/sort/pagination
  @Get('users')
  listUsers(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('name') name?: string,
    @Query('email') email?: string,
    @Query('address') address?: string,
    @Query('role') role?: 'admin' | 'user' | 'store_owner',
    @Query('sortBy') sortBy?: 'name' | 'email' | 'address' | 'role' | 'created_at',
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    return this.adminService.listUsers({ page: Number(page), limit: Number(limit), name, email, address, role, sortBy, sortOrder });
  }

  // User details (if store_owner, include store averages)
  @Get('users/:id')
  getUser(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.getUserDetails(id);
  }

  // List stores with average rating + filters/sort/pagination
  @Get('stores')
  listStores(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('name') name?: string,
    @Query('email') email?: string,
    @Query('address') address?: string,
    @Query('sortBy') sortBy?: 'name' | 'email' | 'address' | 'average' | 'created_at',
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    return this.adminService.listStores({ page: Number(page), limit: Number(limit), name, email, address, sortBy, sortOrder });
  }
}
