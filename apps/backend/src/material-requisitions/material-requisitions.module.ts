import { Module } from '@nestjs/common';
import { MaterialRequisitionsService } from './material-requisitions.service';
import { MaterialRequisitionsController } from './material-requisitions.controller';

@Module({
  providers: [MaterialRequisitionsService],
  controllers: [MaterialRequisitionsController],
  exports: [MaterialRequisitionsService],
})
export class MaterialRequisitionsModule {}
