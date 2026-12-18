import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthorizationModule } from '../../common/authorization/authorization.module.js';

import {
  FamilyDetails,
  FamilyDetailsSchema,
} from '../../database/schemas/family-details.schema.js';

import {
  User,
  UserSchema,
} from '../../database/schemas/user.schema.js';

import {
  Role,
  RoleSchema,
} from '../../database/schemas/role.schema.js';

import { FamilyDetailsController } from './family-details.controller.js';
import { FamilyDetailsService } from './family-details.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: FamilyDetails.name,
        schema: FamilyDetailsSchema,
      },
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: Role.name,
        schema: RoleSchema,
      },
    ]),

    AuthorizationModule,
  ],
  controllers: [
    FamilyDetailsController,
  ],
  providers: [
    FamilyDetailsService,
  ],
  exports: [
    FamilyDetailsService,
  ],
})
export class FamilyDetailsModule {}