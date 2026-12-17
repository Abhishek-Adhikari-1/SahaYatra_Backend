import { Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import type { ClientSession, Connection, Model } from 'mongoose';
import {
  REFRESH_TOKEN_MODEL,
  type RefreshToken,
  type NewRefreshToken,
} from '../entities/refresh-token.entity.js';

@Injectable()
export class RefreshTokensRepository {
  constructor(
    @InjectModel(REFRESH_TOKEN_MODEL)
    private readonly tokens: Model<RefreshToken>,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  transaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
    return this.connection.transaction(work);
  }

  async create(token: NewRefreshToken, session?: ClientSession) {
    await new this.tokens(token).save({ session });
  }

  claim(tokenHash: string, session: ClientSession) {
    const now = new Date();
    return this.tokens
      .findOneAndUpdate(
        { tokenHash, usedAt: null, revokedAt: null, expiresAt: { $gt: now } },
        { $set: { usedAt: now } },
        { session, returnDocument: 'after' },
      )
      .lean()
      .exec();
  }

  async revokeByHash(tokenHash: string, session: ClientSession) {
    const token = await this.tokens
      .findOne({ tokenHash, revokedAt: null })
      .select('familyId')
      .session(session)
      .lean()
      .exec();
    if (token) await this.revokeFamily(token.familyId, session);
  }

  async revokeFamily(familyId: string, session: ClientSession) {
    await this.tokens
      .updateMany(
        { familyId, revokedAt: null },
        { $set: { revokedAt: new Date() } },
        { session },
      )
      .exec();
  }
}
