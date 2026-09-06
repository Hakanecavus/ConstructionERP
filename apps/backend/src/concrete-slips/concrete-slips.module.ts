import { Module } from '@nestjs/common';
import { ConcreteSlipsService } from './concrete-slips.service';
import { ConcreteSlipsController } from './concrete-slips.controller';

@Module({
  providers: [ConcreteSlipsService],
  controllers: [ConcreteSlipsController],
  exports: [ConcreteSlipsService],
})
export class ConcreteSlipsModule {}
