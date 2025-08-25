import { IsEmail, IsEnum, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @Length(20, 60) // Name: Min 20, Max 60
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(400) // Address: Max 400
  address?: string;

  @IsString()
  @Length(8, 16) // Password: 8-16
  @Matches(/[A-Z]/, { message: 'Password must include at least one uppercase letter' })
  @Matches(/[!@#$%^&*(),.?":{}|<>]/, { message: 'Password must include at least one special character' })
  password: string;

  @IsEnum(['admin', 'user', 'store_owner'] as any, { message: 'role must be admin|user|store_owner' })
  role: 'admin' | 'user' | 'store_owner';
}
