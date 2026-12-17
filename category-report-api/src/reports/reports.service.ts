import { Injectable, BadRequestException } from '@nestjs/common';
import {isValidReportPeriod } from './helpers/validate-report-period';
import { CategoryReportItemDto } from './dto/category-report-item.dto';
import { TopProductReportItemDto } from './dto/top-product-report-item.dto';

@Injectable()
export class ReportsService {

    getCategories(startDate: string, endDate: string): CategoryReportItemDto[] {
        if (!isValidReportPeriod(startDate, endDate)) {
            throw new BadRequestException('Invalid report period. Start date must be less than or equal to end date.');
        }
        // Aqui você pode implementar a lógica para buscar os relatórios com base no período fornecido de forma categorizada.
        return [];
    }

    getTopProducts(startDate: string, endDate: string): TopProductReportItemDto[] {
        if (!isValidReportPeriod(startDate, endDate)) {
            throw new BadRequestException('Invalid report period. Start date must be less than or equal to end date.');
        }
        // Aqui você pode implementar a lógica para buscar os produtos mais vendidos com base no período fornecido.
        return [];
    }
}