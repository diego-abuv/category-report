import { Module } from '@nestjs/common';
import { ReportController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
    controllers: [ReportController],
    providers: [ReportsService]
})

export class ReportsModule {}