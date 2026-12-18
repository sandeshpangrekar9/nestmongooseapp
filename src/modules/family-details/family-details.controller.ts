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

import { FamilyDetailsService } from './family-details.service.js';

import { CreateFamilyDetailsDto } from './dto/create-family-details.dto.js';
import { UpdateFamilyDetailsDto } from './dto/update-family-details.dto.js';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../../common/guards/permissions.guard.js';

import { Permissions } from '../../common/decorators/permissions.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';

@ApiTags('Family Details')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('users/:user_id/family-details')
export class FamilyDetailsController {
  constructor(
    private readonly familyDetailsService: FamilyDetailsService,
  ) {}

  @Post()
  @Permissions('family_details.create')
  upsert(
    @Param('user_id') user_id: string,
    @Body() dto: CreateFamilyDetailsDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.familyDetailsService.upsert(
      user_id,
      dto,
      user.user_id,
    );
  }

  @Get()
  @Permissions('family_details.read')
  findOne(@Param('user_id') user_id: string) {
    return this.familyDetailsService.findOne(user_id);
  }

  @Put()
  @Permissions('family_details.update')
  update(
    @Param('user_id') user_id: string,
    @Body() dto: UpdateFamilyDetailsDto,
    @CurrentUser() user: { user_id: string },
  ) {
    return this.familyDetailsService.update(
      user_id,
      dto,
      user.user_id,
    );
  }

  @Delete()
  @Permissions('family_details.delete')
  remove(@Param('user_id') user_id: string) {
    return this.familyDetailsService.remove(user_id);
  }
}