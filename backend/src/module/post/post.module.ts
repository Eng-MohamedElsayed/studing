import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostController } from './post.controller.js';
import { PostService } from './providers/post.services.js';
import { Post } from './entities/post.entity.js';
import { MetaOptionModule } from '../meta-option/meta-option.module.js';

@Module({
  controllers: [PostController],
  providers: [PostService],
  imports: [TypeOrmModule.forFeature([Post]), MetaOptionModule],
})
export class PostModule {}
