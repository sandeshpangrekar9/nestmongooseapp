import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';

import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { UsersService } from './users.service.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';

import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @Post()
  @Permissions('users.create')
  create(
    @Body() dto: CreateUserDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.usersService.create(dto, user.user_id);
  }

  @Get()
  @Permissions('users.read')
  findAll(@Query() query: QueryUsersDto) {
    return this.usersService.findAll(query);
  }

  @Get(':user_id')
  @Permissions('users.read')
  findOne(@Param('user_id') user_id: string) {
    return this.usersService.findOne(user_id);
  }

  @Put(':user_id')
  @Permissions('users.update')
  update(
    @Param('user_id') user_id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.usersService.update(
      user_id,
      dto,
      user.user_id,
    );
  }

  @Delete(':user_id')
  @Permissions('users.delete')
  deactivate(
    @Param('user_id') user_id: string,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.usersService.deactivate(
      user_id,
      user.user_id,
    );
  }
}