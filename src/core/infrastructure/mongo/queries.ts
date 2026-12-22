import { ConflictException } from '@nestjs/common';
import { mongo, type Model, type Types } from 'mongoose';
import type { ListDto } from '../../dto/list.dto.js';

export function contains(text: string) {
  return new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

export async function paginate<T>(
  model: Model<T>,
  filter: Record<string, unknown>,
  { page, limit }: ListDto,
) {
  const [items, total] = await Promise.all([
    model
      .find(filter)
      .sort({ _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec(),
    model.countDocuments(filter).exec(),
  ]);
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export function duplicate(message: string) {
  return (error: unknown): never => {
    if (error instanceof mongo.MongoServerError && error.code === 11000)
      throw new ConflictException(message);
    throw error;
  };
}

export function recordMetadata(row: {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: row._id.toHexString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
