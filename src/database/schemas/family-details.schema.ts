import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type FamilyDetailsDocument =
  HydratedDocument<FamilyDetails>;

@Schema({
  collection: 'family_details',
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
})
export class FamilyDetails {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  })
  user_id: Types.ObjectId;

  @Prop()
  father_name: string;

  @Prop()
  mother_name: string;

  @Prop()
  spouse_name: string;

  @Prop()
  marital_status: string;

  @Prop({ default: 0, min: 0 })
  number_of_children: number;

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

export const FamilyDetailsSchema =
  SchemaFactory.createForClass(FamilyDetails);