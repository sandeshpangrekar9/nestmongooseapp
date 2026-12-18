import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthorizationModule } from '../../common/authorization/authorization.module.js';

import {
  Role,
  RoleSchema,
} from '../../database/schemas/role.schema.js';

import {
  User,
  UserSchema,
} from '../../database/schemas/user.schema.js';

import { RolesController } from './roles.controller.js';
import { RolesService } from './roles.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Role.name,
        schema: RoleSchema,
      },
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),

    AuthorizationModule,
  ],
  controllers: [
    RolesController,
  ],
  providers: [
    RolesService,
  ],
  exports: [
    RolesService,
  ],
})
export class RolesModule {}