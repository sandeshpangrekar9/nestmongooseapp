import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

import {
  User,
  UserDocument,
} from '../../database/schemas/user.schema.js';

import {
  Role,
  RoleDocument,
} from '../../database/schemas/role.schema.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import mongoose from 'mongoose';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Role.name)
    private readonly roleModel: Model<RoleDocument>,

    private readonly configService: ConfigService,
  ) {}

  private async validateRoleAssignment(
    role_id: string,
    current_user_id: string,
  ) {
    if (!Types.ObjectId.isValid(role_id)) {
      throw new BadRequestException('Invalid role_id');
    }

    const [role, currentUser] = await Promise.all([
      this.roleModel.findById(role_id),
      this.userModel.findById(current_user_id),
    ]);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (!currentUser || !currentUser.is_active) {
      throw new ForbiddenException('Invalid current user');
    }

    const currentRole = await this.roleModel.findById(
      currentUser.role_id,
    );

    if (!currentRole) {
      throw new ForbiddenException('Current role not found');
    }

    const canGrantAll = role.permissions.every(
      (permission) => currentRole.permissions.includes(permission),
    );

    if (!canGrantAll) {
      throw new ForbiddenException(
        'You cannot assign a role with permissions you do not have',
      );
    }

    return role;
  }

  async create(dto: CreateUserDto, current_user_id: string) {
    const email = dto.email.toLowerCase();

    const existingUser = await this.userModel.findOne({
      $or: [
        { email },
        { mobile_number: dto.mobile_number },
      ],
    });

    if (existingUser) {
      throw new ConflictException(
        'Email or mobile number already exists',
      );
    }

    await this.validateRoleAssignment(
      dto.role_id,
      current_user_id,
    );

    const rounds =
      this.configService.get<number>('bcryptRounds') || 12;

    const hashedPassword = await bcrypt.hash(
      dto.password,
      rounds,
    );

    try {
      const user = await this.userModel.create({
        first_name: dto.first_name,
        last_name: dto.last_name,
        email,
        mobile_number: dto.mobile_number,
        password: hashedPassword,
        role_id: new Types.ObjectId(dto.role_id),
        created_by: new Types.ObjectId(current_user_id),
      });

      return {
        user_id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        mobile_number: user.mobile_number,
        role_id: user.role_id,
      };
    } catch (error) {
      if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
        throw new ConflictException(
          'Email or mobile number already exists',
        );
      }

      throw error;
    }
  }

  async findAll(query: QueryUsersDto) {
    const { page, limit } = query;

    const [data, total] = await Promise.all([
      this.userModel
        .find()
        .select('-password')
        .populate('role_id', 'role_name slug')
        .sort({ created_at: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      this.userModel.countDocuments(),
    ]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        total_pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(user_id: string) {
    if (!Types.ObjectId.isValid(user_id)) {
      throw new BadRequestException('Invalid user_id');
    }

    const user = await this.userModel
      .findById(user_id)
      .select('-password')
      .populate('role_id', 'role_name slug')
      .lean();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(
    user_id: string,
    dto: UpdateUserDto,
    current_user_id: string,
  ) {
    if (!Types.ObjectId.isValid(user_id)) {
      throw new BadRequestException('Invalid user_id');
    }

    if (dto.role_id) {
      await this.validateRoleAssignment(
        dto.role_id,
        current_user_id,
      );
    }

    const updateData: Record<string, unknown> = {
      ...dto,
      updated_by: new Types.ObjectId(current_user_id),
    };

    if (dto.email) {
      updateData.email = dto.email.toLowerCase();
    }

    if (dto.role_id) {
      updateData.role_id = new Types.ObjectId(dto.role_id);
    }

    try {
      const user = await this.userModel.findByIdAndUpdate(
        user_id,
        { $set: updateData },
        { new: true, runValidators: true },
      )
        .select('-password')
        .populate('role_id', 'role_name slug');

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return user;
    } catch (error) {
      if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
        throw new ConflictException(
          'Email or mobile number already exists',
        );
      }

      throw error;
    }
  }

  async deactivate(
    user_id: string,
    current_user_id: string,
  ) {
    if (!Types.ObjectId.isValid(user_id)) {
      throw new BadRequestException('Invalid user_id');
    }

    if (user_id === current_user_id) {
      throw new BadRequestException(
        'You cannot deactivate your own account',
      );
    }

    const user = await this.userModel.findByIdAndUpdate(
      user_id,
      {
        $set: {
          is_active: false,
          updated_by: new Types.ObjectId(current_user_id),
        },
      },
      { new: true },
    ).select('-password');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'User deactivated successfully',
      user_id: user._id,
    };
  }
}