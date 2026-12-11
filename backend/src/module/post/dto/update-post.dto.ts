import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreatePostDto } from './create-post.dto.js';

export class UpdatePostDto extends PartialType(
  PickType(CreatePostDto, [
    'title',
    'slug',
    'status',
    'content',
    'featuredImage',
    'publishedOn',
  ] as const),
) {}
