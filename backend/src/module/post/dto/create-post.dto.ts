import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PostStatus } from '../enums/post-status.enum.js';
import { CreateMetaOptionDto } from '../../meta-option/dto/create-meta-option.dto.js';
import { Tag } from '../../tags/entities/tag.entity.js';

export class CreatePostDto {
  @ApiProperty({ example: 'My First Post', maxLength: 200 })
  @IsString()
  @Length(2, 200)
  title!: string;

  @ApiProperty({ example: 'my-first-post', maxLength: 200 })
  @IsString()
  @Length(1, 200)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be in kebab-case format',
  })
  slug!: string;

  @ApiProperty({ example: 'post type' })
  @IsString()
  postType!: string;

  @ApiPropertyOptional({ enum: PostStatus, default: PostStatus.DRAFT })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiProperty({ example: 'A longer article body goes here.' })
  @IsString()
  @IsNotEmpty()
  content!: string;

  @ApiPropertyOptional({ example: 'https://example.com/cover.jpg' })
  @IsOptional()
  @IsUrl()
  featuredImage?: string | null;

  @ApiPropertyOptional({
    example: '2026-11-17T12:00:00.000Z',
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString()
  publishedOn?: string | null;

  @ApiPropertyOptional({ type: CreateMetaOptionDto })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateMetaOptionDto)
  metaOptions?: CreateMetaOptionDto | null;


  @ApiPropertyOptional({ example: ['tag1', 'tag2'] })
  @IsOptional()
  @IsString({ each: true })
  tags?: Tag[] 
}
