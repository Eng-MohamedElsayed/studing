import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateMetaOptionDto {
  @ApiProperty({
    type: 'array',
    items: {
      type: 'json',
    },
    example: {
      theme: 'dark',
      language: 'en',
      sidebar: { enabled: true, position: 'left' },
    },
  })
  @IsNotEmpty()
  metaValue!: string;
}
