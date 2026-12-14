import { Schema } from 'mongoose';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  gender?: 'male' | 'female';
}

export interface UserIdCounter {
  _id: string;
  value: number;
}

export const USER_MODEL = 'User';
export const USER_ID_COUNTER_MODEL = 'UserIdCounter';

export const userMongoSchema = new Schema<UserRecord>(
  {
    id: { type: Number, required: true, unique: true, immutable: true },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
    },
    gender: { type: String, enum: ['male', 'female'] },
  },
  { collection: 'users', id: false, versionKey: false },
);

export const userIdCounterSchema = new Schema<UserIdCounter>(
  {
    _id: { type: String, required: true },
    value: { type: Number, required: true },
  },
  { collection: 'counters', versionKey: false },
);
