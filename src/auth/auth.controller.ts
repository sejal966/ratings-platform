import { Body, Controller, Get, Post, UseGuards, Req, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Public: Register a normal user
   * Body: { name, email, address, password }
   */
  @Post('register')
  async register(
    @Body()
    body: {
      name: string;
      email: string;
      address: string;
      password: string;
    },
  ) {
    return this.authService.register(body);
  }

  /**
   * Public: Login
   * Body: { email, password }
   * Returns: { access_token, user }
   */
  @Post('login')
  @HttpCode(200)
  async login(
    @Body()
    body: {
      email: string;
      password: string;
    },
  ) {
    return this.authService.login(body.email, body.password);
  }

  /**
   * Authenticated: Echo current user from JWT (useful for debugging tokens/roles)
   * Header: Authorization: Bearer <token>
   * Returns: { id, role } from JwtStrategy.validate()
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: any) {
    return req.user;
  }
}
