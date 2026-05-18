import { Module } from '@nestjs/common';
import { BaysController } from './bays/bays.controller';
import { BaysService } from './bays/bays.service';
import { FloorsController } from './floors/floors.controller';
import { FloorsService } from './floors/floors.service';
import { SpotsController } from './spots/spots.controller';
import { SpotsService } from './spots/spots.service';

@Module({
  controllers: [FloorsController, BaysController, SpotsController],
  providers: [FloorsService, BaysService, SpotsService],
  exports: [SpotsService]
})
export class GarageModule {}
