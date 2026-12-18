import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type RefreshTokenDocument =
  HydratedDocument<RefreshToken>;

@Schema({
  collection: 'refresh_tokens',
  timestamps: {
    createdAt: 'created_at',
    updatedAt: false,
  },
})
export class RefreshToken {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  user_id: Types.ObjectId;

  @Prop({
    required: true,
    select: false,
  })
  token_hash: string;

  @Prop({ required: true })
  expires_at: Date;
}

export const RefreshTokenSchema =
  SchemaFactory.createForClass(RefreshToken);

RefreshTokenSchema.index({ user_id: 1 });
RefreshTokenSchema.index(
  { expires_at: 1 },
  { expireAfterSeconds: 0 },
);