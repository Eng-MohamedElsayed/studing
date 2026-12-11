import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Post } from '../../post/entities/post.entity.js';

@Entity({ name: 'tags' })
export class Tag {
  @ApiProperty({ example: 1, description: 'The tag identifier.' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({
    example: 'featured',
    description: 'The display name for the tag.',
    maxLength: 100,
  })
  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @ApiProperty({
    example: 'featured',
    description: 'A unique URL-friendly identifier for the tag.',
    maxLength: 150,
  })
  @Column({ type: 'varchar', length: 150, unique: true })
  slug!: string;

  @ApiPropertyOptional({
    example: 'A curated group of featured items.',
    description: 'Optional details about how this tag is used.',
    nullable: true,
  })
  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @ApiPropertyOptional({
    example: { color: 'blue', priority: 1 },
    description: 'Optional JSON metadata associated with the tag.',
    type: 'object',
    additionalProperties: true,
    nullable: true,
  })
  @Column({ type: 'jsonb', nullable: true })
  schema!: Record<string, unknown> | null;

  @ApiPropertyOptional({
    example: 'https://cdn.example.com/tags/featured.png',
    description: 'Optional URL of the tag image.',
    maxLength: 2048,
    nullable: true,
  })
  @Column({ type: 'varchar', length: 2048, nullable: true })
  featuredImageUrl!: string | null;

  @ApiProperty({
    example: '2026-11-17T12:00:00.000Z',
    description: 'When the tag was created.',
  })
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @ApiProperty({
    example: '2026-11-17T12:00:00.000Z',
    description: 'When the tag was last updated.',
  })
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @ApiPropertyOptional({
    example: '2026-11-17T12:00:00.000Z',
    description: 'When the tag was soft-deleted, or null while active.',
    nullable: true,
  })
  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;

  @ManyToMany(() => Post, (post) => post.tags)
  posts!: Post[];
}
