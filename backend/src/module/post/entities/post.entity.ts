import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';
import { PostStatus } from '../enums/post-status.enum.js';
import { MetaOption } from '../../meta-option/entities/meta-option.entity.js';
import { Tag } from '../../tags/entities/tag.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity({ name: 'posts' })
export class Post {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'varchar', length: 200 })
  postType!: string;

  @Column({ type: 'varchar', length: 200, unique: true })
  slug!: string;

  @Column({
    type: 'enum',
    enum: PostStatus,
    enumName: 'post_status_enum',
    default: PostStatus.DRAFT,
  })
  status!: PostStatus;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  schema: string;

  @Column({ type: 'varchar', length: 2048, nullable: true })
  featuredImage!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  publishedOn!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToOne(() => MetaOption, (meta) => meta.posts, {
    cascade: true,
    eager: true,
  })
  @JoinColumn()
  metaOptions?: MetaOption | null;

  @ManyToOne((user) => User, (user) => user.posts)
  author: User;

  @ManyToMany(() => Tag, (tag) => tag.posts,{
    eager: true,
  })
  @JoinTable({ name: 'post_tags' })
  tags!: Tag[];
}
