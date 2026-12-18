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

import { RolesService } from './roles.service.js';

import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';

import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('roles')
export class RolesController {
  constructor(
    private readonly rolesService: RolesService,
  ) {}

  @Post()
  @Permissions('roles.create')
  create(
    @Body() dto: CreateRoleDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.rolesService.create(
      dto,
      user.user_id,
    );
  }

  @Get()
  @Permissions('roles.read')
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':role_id')
  @Permissions('roles.read')
  findOne(@Param('role_id') role_id: string) {
    return this.rolesService.findOne(role_id);
  }

  @Put(':role_id')
  @Permissions('roles.update')
  update(
    @Param('role_id') role_id: string,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.rolesService.update(
      role_id,
      dto,
      user.user_id,
    );
  }

  @Delete(':role_id')
  @Permissions('roles.delete')
  remove(@Param('role_id') role_id: string) {
    return this.rolesService.remove(role_id);
  }
}