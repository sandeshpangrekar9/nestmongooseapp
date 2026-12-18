import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  FamilyDetails,
  FamilyDetailsDocument,
} from '../../database/schemas/family-details.schema.js';

import {
  User,
  UserDocument,
} from '../../database/schemas/user.schema.js';

import { CreateFamilyDetailsDto } from './dto/create-family-details.dto.js';
import { UpdateFamilyDetailsDto } from './dto/update-family-details.dto.js';
import mongoose from 'mongoose';

@Injectable()
export class FamilyDetailsService {
  constructor(
    @InjectModel(FamilyDetails.name)
    private readonly familyDetailsModel: Model<FamilyDetailsDocument>,

    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  private async validateUser(user_id: string) {
    if (!Types.ObjectId.isValid(user_id)) {
      throw new BadRequestException('Invalid user_id');
    }

    const user = await this.userModel.findById(user_id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async upsert(
    user_id: string,
    dto: CreateFamilyDetailsDto,
    current_user_id: string,
  ) {
    await this.validateUser(user_id);

    try {
      return await this.familyDetailsModel.findOneAndUpdate(
        {
          user_id: new Types.ObjectId(user_id),
        },
        {
          $set: {
            ...dto,
            updated_by: new Types.ObjectId(current_user_id),
          },

          $setOnInsert: {
            user_id: new Types.ObjectId(user_id),
            created_by: new Types.ObjectId(current_user_id),
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
        },
      );
    } catch (error) {
      if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
        throw new BadRequestException(
          'Family details already exist. Please retry the update.',
        );
      }

      throw error;
    }
  }

  async findOne(user_id: string) {
    await this.validateUser(user_id);

    const familyDetails = await this.familyDetailsModel
      .findOne({ user_id })
      .lean();

    if (!familyDetails) {
      throw new NotFoundException(
        'Family details not found',
      );
    }

    return familyDetails;
  }

  async update(
    user_id: string,
    dto: UpdateFamilyDetailsDto,
    current_user_id: string,
  ) {
    await this.validateUser(user_id);

    const familyDetails = await this.familyDetailsModel.findOneAndUpdate(
      { user_id },
      {
        $set: {
          ...dto,
          updated_by: new Types.ObjectId(current_user_id),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!familyDetails) {
      throw new NotFoundException(
        'Family details not found. Create it first.',
      );
    }

    return familyDetails;
  }

  async remove(user_id: string) {
    await this.validateUser(user_id);

    const familyDetails =
      await this.familyDetailsModel.findOneAndDelete({
        user_id,
      });

    if (!familyDetails) {
      throw new NotFoundException(
        'Family details not found',
      );
    }

    return {
      message: 'Family details deleted successfully',
    };
  }
}