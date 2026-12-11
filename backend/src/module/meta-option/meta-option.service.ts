import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMetaOptionDto } from './dto/create-meta-option.dto.js';
import { UpdateMetaOptionDto } from './dto/update-meta-option.dto.js';
import { MetaOption } from './entities/meta-option.entity.js';

@Injectable()
export class MetaOptionService {
  constructor(
    @InjectRepository(MetaOption)
    private readonly metaOptionsRepository: Repository<MetaOption>,
  ) {}

  async create(
    createMetaOptionDto?: CreateMetaOptionDto | null,
  ): Promise<MetaOption | null> {
    if (!createMetaOptionDto?.metaValue) {
      return null;
    }

    const metaOption = this.metaOptionsRepository.create(createMetaOptionDto);
    return this.metaOptionsRepository.save(metaOption);
  }

  findAll(): Promise<MetaOption[]> {
    return this.metaOptionsRepository.find({
      order: { id: 'ASC' },
      relations: {
        posts: true,
      },
    });
  }

  async findOne(id: number): Promise<MetaOption> {
    const metaOption = await this.metaOptionsRepository.findOneBy({ id });
    if (!metaOption) {
      throw new NotFoundException(`Meta option with id "${id}" was not found`);
    }

    return metaOption;
  }

  async update(
    id: number,
    updateMetaOptionDto: UpdateMetaOptionDto,
  ): Promise<MetaOption> {
    const metaOption = await this.metaOptionsRepository.preload({
      id,
      ...updateMetaOptionDto,
    });
    if (!metaOption) {
      throw new NotFoundException(`Meta option with id "${id}" was not found`);
    }

    return this.metaOptionsRepository.save(metaOption);
  }

  async remove(id: number): Promise<{ id: number; deleted: true }> {
    const result = await this.metaOptionsRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Meta option with id "${id}" was not found`);
    }

    return { id, deleted: true };
  }
}
