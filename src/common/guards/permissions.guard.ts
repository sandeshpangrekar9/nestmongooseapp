import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';

import {
  User,
  UserDocument,
} from '../../database/schemas/user.schema.js';

import {
  Role,
  RoleDocument,
} from '../../database/schemas/role.schema.js';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,

    @InjectModel(Role.name)
    private readonly roleModel: Model<RoleDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(
        PERMISSIONS_KEY,
        [context.getHandler(), context.getClass()],
      );

    if (!requiredPermissions?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user_id = request.user?.user_id;

    if (!Types.ObjectId.isValid(user_id)) {
      throw new ForbiddenException('Invalid user');
    }

    const user = await this.userModel.findById(user_id);

    if (!user || !user.is_active) {
      throw new ForbiddenException('User is inactive or unavailable');
    }

    const role = await this.roleModel.findById(user.role_id);

    if (!role) {
      throw new ForbiddenException('Role not found');
    }

    const hasPermissions = requiredPermissions.every(
      (permission) => role.permissions.includes(permission),
    );

    if (!hasPermissions) {
      throw new ForbiddenException('Insufficient permissions');
    }

    request.current_user = user;

    return true;
  }
}