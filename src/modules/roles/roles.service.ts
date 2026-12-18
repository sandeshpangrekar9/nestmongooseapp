import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Role,
  RoleDocument,
} from '../../database/schemas/role.schema.js';

import {
  User,
  UserDocument,
} from '../../database/schemas/user.schema.js';

import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import mongoose from 'mongoose';

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role.name)
    private readonly roleModel: Model<RoleDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  private async validatePermissions(
    permissions: string[],
    current_user_id: string,
  ) {
    const user = await this.userModel.findById(current_user_id);

    if (!user || !user.is_active) {
      throw new ForbiddenException('Invalid current user');
    }

    const currentRole = await this.roleModel.findById(user.role_id);

    if (!currentRole) {
      throw new ForbiddenException('Current role not found');
    }

    const canGrantAll = permissions.every(
      (permission) => currentRole.permissions.includes(permission),
    );

    if (!canGrantAll) {
      throw new ForbiddenException(
        'You cannot grant permissions that you do not have',
      );
    }
  }

  async create(dto: CreateRoleDto, current_user_id: string) {
    await this.validatePermissions(
      dto.permissions,
      current_user_id,
    );

    try {
      return await this.roleModel.create({
        role_name: dto.role_name,
        slug: dto.slug.toLowerCase(),
        permissions: dto.permissions,
        is_system: false,
        created_by: new Types.ObjectId(current_user_id),
      });
    } catch (error) {
      if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
        throw new ConflictException('Role slug already exists');
      }

      throw error;
    }
  }

  async findAll() {
    return this.roleModel
      .find()
      .sort({ role_name: 1 })
      .lean();
  }

  async findOne(role_id: string) {
    if (!Types.ObjectId.isValid(role_id)) {
      throw new BadRequestException('Invalid role_id');
    }

    const role = await this.roleModel.findById(role_id).lean();

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async update(
    role_id: string,
    dto: UpdateRoleDto,
    current_user_id: string,
  ) {
    if (!Types.ObjectId.isValid(role_id)) {
      throw new BadRequestException('Invalid role_id');
    }

    const role = await this.roleModel.findById(role_id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.is_system) {
      throw new BadRequestException(
        'System roles cannot be modified',
      );
    }

    if (dto.permissions) {
      await this.validatePermissions(
        dto.permissions,
        current_user_id,
      );
    }

    try {
      if (dto.role_name !== undefined) {
        role.role_name = dto.role_name;
      }

      if (dto.slug !== undefined) {
        role.slug = dto.slug.toLowerCase();
      }

      if (dto.permissions !== undefined) {
        role.permissions = dto.permissions;
      }

      role.updated_by = new Types.ObjectId(current_user_id);

      return await role.save();
    } catch (error) {
      if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
        throw new ConflictException('Role slug already exists');
      }

      throw error;
    }
  }

  async remove(role_id: string) {
    if (!Types.ObjectId.isValid(role_id)) {
      throw new BadRequestException('Invalid role_id');
    }

    const role = await this.roleModel.findById(role_id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.is_system) {
      throw new BadRequestException(
        'System roles cannot be deleted',
      );
    }

    const assignedUsers = await this.userModel.countDocuments({
      role_id: role._id,
    });

    if (assignedUsers > 0) {
      throw new BadRequestException(
        'Cannot delete a role assigned to users',
      );
    }

    await role.deleteOne();

    return {
      message: 'Role deleted successfully',
    };
  }
}