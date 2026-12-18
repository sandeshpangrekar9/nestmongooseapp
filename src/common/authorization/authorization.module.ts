import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  User,
  UserSchema,
} from '../../database/schemas/user.schema.js';

import {
  Role,
  RoleSchema,
} from '../../database/schemas/role.schema.js';

import { JwtAuthGuard } from '../guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../guards/permissions.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: Role.name,
        schema: RoleSchema,
      },
    ]),
  ],
  providers: [
    JwtAuthGuard,
    PermissionsGuard,
  ],
  exports: [
    JwtAuthGuard,
    PermissionsGuard,
  ],
})
export class AuthorizationModule {}