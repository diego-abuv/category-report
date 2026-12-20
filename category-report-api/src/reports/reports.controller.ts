import { Controller, Get, Query } from '@nestjs/common';
import { ReportPeriodQueryDto } from './dto/report-period-query.dto';
import { CategoryReportItemDto } from './dto/category-report-item.dto';
import { TopProductReportItemDto } from './dto/top-product-report-item.dto';
import { ReportsService } from './reports.service';

@Controller('reports')

export class ReportController {

    constructor(private readonly reportsService: ReportsService) {}

    @Get('categories')
    getCategories(@Query() query: ReportPeriodQueryDto): Promise<CategoryReportItemDto[]> {
        return this.reportsService.getCategories(query.startDate, query.endDate);
    }

    @Get('top-products')
    getTopProducts(@Query() query: ReportPeriodQueryDto): Promise<TopProductReportItemDto[]> {
        return this.reportsService.getTopProducts(query.startDate, query.endDate);
    }
}

