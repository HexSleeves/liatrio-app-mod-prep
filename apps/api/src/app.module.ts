import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config';
import { DatabaseModule } from './database/database.module';
import { GarageModule } from './garage/garage.module';
import { HealthModule } from './health/health.module';
import { ParkingModule } from './parking/parking.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
    DatabaseModule,
    HealthModule,
    GarageModule,
    ParkingModule
  ]
})
export class AppModule {}
