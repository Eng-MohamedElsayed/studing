import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTagDto } from './dto/create-tag.dto.js';
import { UpdateTagDto } from './dto/update-tag.dto.js';
import { Tag } from './entities/tag.entity.js';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagsRepository: Repository<Tag>,
  ) {}

  findAll(): Promise<Tag[]> {
    return this.tagsRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Tag> {
    const tag = await this.tagsRepository.findOneBy({ id });
    if (!tag) {
      throw new NotFoundException(`Tag with id "${id}" was not found`);
    }

    return tag;
  }

  async create(createTagDto: CreateTagDto): Promise<Tag> {
    try {
      const tag = this.tagsRepository.create({
        ...createTagDto,
        description: createTagDto.description ?? null,
        schema: createTagDto.schema ?? null,
        featuredImageUrl: createTagDto.featuredImageUrl ?? null,
      });

      const newTag = await this.tagsRepository.save(tag);
      return newTag;
    } catch (error: unknown) {
      throw new NotFoundException(`Error creating tag: ${error}`);
    }
  }

  async update(id: number, updateTagDto: UpdateTagDto): Promise<Tag> {
    const tag = await this.tagsRepository.preload({ id, ...updateTagDto });
    if (!tag) {
      throw new NotFoundException(`Tag with id "${id}" was not found`);
    }

    return this.tagsRepository.save(tag);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    const result = await this.tagsRepository.softDelete(id);
    if (!result.affected) {
      throw new NotFoundException(`Tag with id "${id}" was not found`);
    }

    return { id, deleted: true };
  }
}
