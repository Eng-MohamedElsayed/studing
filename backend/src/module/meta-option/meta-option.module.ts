import { Module } from '@nestjs/common';
import { MetaOptionService } from './meta-option.service.js';
import { MetaOptionController } from './meta-option.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MetaOption } from './entities/meta-option.entity.js';

@Module({
  controllers: [MetaOptionController],
  providers: [MetaOptionService],
  imports: [TypeOrmModule.forFeature([MetaOption])],
  exports: [MetaOptionService],
})
export class MetaOptionModule {}
