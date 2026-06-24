import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    try {
      console.log('LOGIN HIT');

      const user = await this.usersService.findByEmail(email);

      console.log('USER:', user);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (!user.password) {
        throw new UnauthorizedException('Password missing in DB');
      }

      const isMatch = await bcrypt.compare(password, user.password);

      console.log('MATCH:', isMatch);

      if (!isMatch) {
        throw new UnauthorizedException('Wrong password');
      }

      return {
        access_token: this.jwtService.sign({
          sub: user.id,
          email: user.email,
          role: user.role,
        }),
      };
    } catch (err) {
      console.error('LOGIN ERROR:', err);
      throw err;
    }
  }

  async me(userId: string) {
    return this.usersService.findById(userId);
  }
}
