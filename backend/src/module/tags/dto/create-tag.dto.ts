import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateTagDto {
  @ApiProperty({
    description: 'The display name for the tag.',
    example: 'featured',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  name!: string;

  @ApiProperty({
    description: 'A unique URL-friendly identifier for the tag.',
    example: 'featured',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty()
  @Length(1, 150)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must contain lowercase letters, numbers, and hyphens only',
  })
  slug!: string;

  @ApiPropertyOptional({
    description: 'Optional details about how this tag is used.',
    example: 'A curated group of featured items.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  description?: string;

  @ApiPropertyOptional({
    description: 'Optional JSON metadata associated with the tag.',
    example: { color: 'blue', priority: 1 },
    type: 'object',
    additionalProperties: true,
  })
  @IsOptional()
  @IsObject()
  schema?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Optional URL of the tag image.',
    example: 'https://cdn.example.com/tags/featured.png',
    maxLength: 2048,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  @IsUrl({}, { message: 'featuredImageUrl must be a valid URL' })
  featuredImageUrl?: string;
}
