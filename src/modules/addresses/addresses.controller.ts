import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';

import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AddressesService } from './addresses.service.js';

import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';

import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';

@ApiTags('Addresses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('users/:user_id/addresses')
export class AddressesController {
  constructor(
    private readonly addressesService: AddressesService,
  ) {}

  @Post()
  @Permissions('addresses.create')
  create(
    @Param('user_id') user_id: string,
    @Body() dto: CreateAddressDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.addressesService.create(
      user_id,
      dto,
      user.user_id,
    );
  }

  @Get()
  @Permissions('addresses.read')
  findAll(@Param('user_id') user_id: string) {
    return this.addressesService.findAll(user_id);
  }

  @Get(':address_id')
  @Permissions('addresses.read')
  findOne(
    @Param('user_id') user_id: string,
    @Param('address_id') address_id: string,
  ) {
    return this.addressesService.findOne(
      user_id,
      address_id,
    );
  }

  @Put(':address_id')
  @Permissions('addresses.update')
  update(
    @Param('user_id') user_id: string,
    @Param('address_id') address_id: string,
    @Body() dto: UpdateAddressDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.addressesService.update(
      user_id,
      address_id,
      dto,
      user.user_id,
    );
  }

  @Delete(':address_id')
  @Permissions('addresses.delete')
  remove(
    @Param('user_id') user_id: string,
    @Param('address_id') address_id: string,
  ) {
    return this.addressesService.remove(
      user_id,
      address_id,
    );
  }
}