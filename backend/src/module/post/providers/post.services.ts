import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePostDto } from '../dto/create-post.dto.js';
import { Post } from '../entities/post.entity.js';
import { UpdatePostDto } from '../dto/update-post.dto.js';
import { MetaOptionService } from '../../meta-option/meta-option.service.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    private readonly ConfigService: ConfigService,
    private readonly MetaOptionService: MetaOptionService,
  ) {}

  getPosts(page: number, limit: number): Promise<Post[]> {

  throw new HttpException({
    status: HttpStatus.BAD_REQUEST,
    error: 'This is a custom message',
    fileName: 'post.services.ts',
    lineNumber: 20,
  }, HttpStatus.BAD_REQUEST,{
    cause: new Error('This is the cause of the error'),
    description: 'This is a description of the error',
  });
    return this.postsRepository.find({
      skip: (page - 1) * limit,
      take: limit,
      order: { id: 'ASC' },
    });
  }

  async getPostById(id: number): Promise<Post> {
    const post = await this.postsRepository.findOne({
      where: { id },
    });
    if (!post) {
      throw new NotFoundException(`Post with id "${id}" was not found`);
    }

    return post;
  }

  async createPost(createPostDto: CreatePostDto): Promise<Post> {
    const postFields = createPostDto;

    const post = this.postsRepository.create({
      ...postFields,
      publishedOn: createPostDto.publishedOn
        ? new Date(createPostDto.publishedOn)
        : null,
    });

    return this.postsRepository.save(post);
  }

  async updatePost(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
    const post = await this.postsRepository.preload({
      id,
      ...updatePostDto,
      ...(updatePostDto.publishedOn !== undefined
        ? {
            publishedOn: updatePostDto.publishedOn
              ? new Date(updatePostDto.publishedOn)
              : null,
          }
        : {}),
    });
    if (!post) {
      throw new NotFoundException(`Post with id "${id}" was not found`);
    }

    return this.postsRepository.save(post);
  }

  async removePost(id: number): Promise<{ id: number; deleted: true }> {
    const post = await this.postsRepository.findOne({
      where: {
        id,
      },
    });
    if (!post) {
      throw new NotFoundException(`Post with id "${id}" was not found`);
    }
    await this.postsRepository.delete(post?.id);

    // await this.MetaOptionService.remove(post.id)

    return { id, deleted: true };
  }
}
