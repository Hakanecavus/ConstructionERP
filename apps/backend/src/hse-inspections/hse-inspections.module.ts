import { Module } from '@nestjs/common';
import { HseInspectionsController } from './hse-inspections.controller';
import { HseInspectionsService } from './hse-inspections.service';

@Module({
  controllers: [HseInspectionsController],
  providers: [HseInspectionsService],
  exports: [HseInspectionsService],
})
export class HseInspectionsModule {}
