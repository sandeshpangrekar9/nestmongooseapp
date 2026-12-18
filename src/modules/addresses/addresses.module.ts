import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthorizationModule } from '../../common/authorization/authorization.module.js';

import {
  Address,
  AddressSchema,
} from '../../database/schemas/address.schema.js';

import {
  User,
  UserSchema,
} from '../../database/schemas/user.schema.js';

import {
  Role,
  RoleSchema,
} from '../../database/schemas/role.schema.js';

import { AddressesController } from './addresses.controller.js';
import { AddressesService } from './addresses.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Address.name,
        schema: AddressSchema,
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
    AddressesController,
  ],
  providers: [
    AddressesService,
  ],
  exports: [
    AddressesService,
  ],
})
export class AddressesModule {}