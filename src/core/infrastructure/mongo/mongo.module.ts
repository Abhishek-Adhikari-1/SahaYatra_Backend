import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppConfigModule } from '../../config/app-config.module.js';
import type { AppEnv } from '../../config/env.schema.js';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [AppConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppEnv, true>) => ({
        uri: config.get('MONGODB_URI', { infer: true }),
        dbName: config.get('MONGODB_DATABASE', { infer: true }),
        serverSelectionTimeoutMS: 5000,
        retryAttempts: 1,
      }),
    }),
  ],
})
export class MongoModule {}
