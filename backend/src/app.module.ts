import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PostModule } from './module/post/post.module.js';
import { ConfigModule, ConfigService, type ConfigType } from '@nestjs/config';
import { UsersModule } from './module/users/users.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TagsModule } from './module/tags/tags.module.js';
import { MetaOptionModule } from './module/meta-option/meta-option.module.js';
import databaseConfig from './database.config.js';

const ENV = process.env.NODE_ENV;
type AppConfig = {
  database: ConfigType<typeof databaseConfig>;
};

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ENV ? `.env.${ENV}` : '.env',
      load: [databaseConfig],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppConfig>) => ({
        type: 'postgres',
        database: configService.getOrThrow('database.name', { infer: true }),
        port: configService.getOrThrow('database.port', { infer: true }),
        username: configService.getOrThrow('database.user', { infer: true }),
        password: configService.getOrThrow('database.password', { infer: true }),
        host: configService.getOrThrow('database.host', { infer: true }),
        autoLoadEntities: true,
        synchronize: true,
        ssl:configService.getOrThrow('database.host', { infer: true }) !== 'localhost' ? { rejectUnauthorized: false } : false,
      }),
    }),
    PostModule,
    UsersModule,
    TagsModule,
    MetaOptionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
