import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Post } from '../../post/entities/post.entity.js';

@Entity({ name: 'meta_options' })
export class MetaOption {
  @ApiProperty({ example: 1, description: 'The meta option identifier.' })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({
    example:
      '{"theme": "dark", "language": "en","sidebar": {"enabled": true, "position": "left"} }',
    description: 'The value stored for this meta option.',
  })
  @Column({ type: 'json', nullable: false })
  metaValue!: string;

  @ApiProperty({
    example: '2026-11-20T12:00:00.000Z',
    description: 'When the meta option was created.',
  })
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @ApiProperty({
    example: '2026-11-20T12:00:00.000Z',
    description: 'When the meta option was last updated.',
  })
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToOne(() => Post, (post) => post.metaOptions, {
    onDelete: 'CASCADE',
  })
  posts: Post | null;
}
