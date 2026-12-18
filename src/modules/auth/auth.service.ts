import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import {
  User,
  UserDocument,
} from '../../database/schemas/user.schema.js';

import {
  Role,
  RoleDocument,
} from '../../database/schemas/role.schema.js';

import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Role.name)
    private readonly roleModel: Model<RoleDocument>,

    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userModel
      .findOne({
        email: dto.email.toLowerCase(),
      })
      .select('+password');

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcrypt.compare(
      dto.password,
      user.password,
    );

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.is_active) {
      throw new ForbiddenException('Account is inactive');
    }

    const role = await this.roleModel.findById(user.role_id);

    if (!role || !role.permissions.includes('auth.login')) {
      throw new ForbiddenException('Login is not permitted');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user._id.toString(),
    });

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 900,

      user: {
        user_id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role_id: role._id,
        role_name: role.role_name,
        permissions: role.permissions,
      },
    };
  }
}