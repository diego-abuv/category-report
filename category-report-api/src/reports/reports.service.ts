import { Injectable, BadRequestException } from '@nestjs/common';
import {isValidReportPeriod } from './helpers/validate-report-period';
import { CategoryReportItemDto } from './dto/category-report-item.dto';
import { TopProductReportItemDto } from './dto/top-product-report-item.dto';
import { ReportsRepository } from './reports.repository';
@Injectable()
export class ReportsService {
    constructor(
        private readonly reportsRepository: ReportsRepository,
    ) {}

    async getCategories(startDate: string, endDate: string): Promise<CategoryReportItemDto[]> {

        if (!isValidReportPeriod(startDate, endDate)) {
            throw new BadRequestException('Invalid report period. Start date must be less than or equal to end date.');
        }
        return this.reportsRepository.findCategories('paid', startDate, endDate);
    }

    async getTopProducts(startDate: string, endDate: string): Promise<TopProductReportItemDto[]> {
        if (!isValidReportPeriod(startDate, endDate)) {
            throw new BadRequestException('Invalid report period. Start date must be less than or equal to end date.');
        }
        // Aqui você pode implementar a lógica para buscar os produtos mais vendidos com base no período fornecido.
        return this.reportsRepository.findTopProducts('paid', startDate, endDate) ;
    }
}