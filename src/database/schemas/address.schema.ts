import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AddressDocument = HydratedDocument<Address>;

@Schema({
  collection: 'addresses',
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
})
export class Address {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  user_id: Types.ObjectId;

  @Prop({ required: true })
  address_type: string;

  @Prop({ required: true })
  address_line_1: string;

  @Prop()
  address_line_2: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  state: string;

  @Prop({ required: true })
  country: string;

  @Prop({ required: true })
  pincode: string;

  @Prop({ default: false })
  is_default: boolean;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    default: null,
  })
  created_by: Types.ObjectId | null;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    default: null,
  })
  updated_by: Types.ObjectId | null;
}

export const AddressSchema = SchemaFactory.createForClass(Address);

AddressSchema.index({ user_id: 1 });
AddressSchema.index({ user_id: 1, created_at: -1 });