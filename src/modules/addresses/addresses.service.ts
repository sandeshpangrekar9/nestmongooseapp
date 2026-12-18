import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Address,
  AddressDocument,
} from '../../database/schemas/address.schema.js';

import {
  User,
  UserDocument,
} from '../../database/schemas/user.schema.js';

import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';

@Injectable()
export class AddressesService {
  constructor(
    @InjectModel(Address.name)
    private readonly addressModel: Model<AddressDocument>,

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

  async create(
    user_id: string,
    dto: CreateAddressDto,
    current_user_id: string,
  ) {
    await this.validateUser(user_id);

    if (dto.is_default) {
      await this.addressModel.updateMany(
        { user_id, is_default: true },
        { $set: { is_default: false } },
      );
    }

    const address = await this.addressModel.create({
      ...dto,
      user_id: new Types.ObjectId(user_id),
      created_by: new Types.ObjectId(current_user_id),
    });

    return address;
  }

  async findAll(user_id: string) {
    await this.validateUser(user_id);

    return this.addressModel
      .find({ user_id })
      .sort({ is_default: -1, created_at: -1 })
      .lean();
  }

  async findOne(user_id: string, address_id: string) {
    await this.validateUser(user_id);

    if (!Types.ObjectId.isValid(address_id)) {
      throw new BadRequestException('Invalid address_id');
    }

    const address = await this.addressModel
      .findOne({
        _id: address_id,
        user_id,
      })
      .lean();

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async update(
    user_id: string,
    address_id: string,
    dto: UpdateAddressDto,
    current_user_id: string,
  ) {
    await this.validateUser(user_id);

    if (!Types.ObjectId.isValid(address_id)) {
      throw new BadRequestException('Invalid address_id');
    }

    const existingAddress = await this.addressModel.findOne({
      _id: address_id,
      user_id,
    });

    if (!existingAddress) {
      throw new NotFoundException('Address not found');
    }

    if (dto.is_default === true) {
      await this.addressModel.updateMany(
        {
          user_id,
          _id: { $ne: address_id },
          is_default: true,
        },
        {
          $set: { is_default: false },
        },
      );
    }

    Object.assign(existingAddress, {
      ...dto,
      updated_by: new Types.ObjectId(current_user_id),
    });

    return existingAddress.save();
  }

  async remove(user_id: string, address_id: string) {
    await this.validateUser(user_id);

    if (!Types.ObjectId.isValid(address_id)) {
      throw new BadRequestException('Invalid address_id');
    }

    const address = await this.addressModel.findOneAndDelete({
      _id: address_id,
      user_id,
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return {
      message: 'Address deleted successfully',
    };
  }
}