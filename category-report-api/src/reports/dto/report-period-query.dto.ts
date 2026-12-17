import { IsDateString } from 'class-validator';

export class ReportPeriodQueryDto {
    @IsDateString({ strict: true })
    startDate: string;

    @IsDateString({ strict: true })
    endDate: string;
}