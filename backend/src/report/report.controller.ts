import { Controller, Get, Query } from '@nestjs/common';
import { ReportService } from './report.service';

@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('daily-summary')
  // Récupère le paramètre 'date' de l'URL (ex: ...?date=2025-10-14)
  getDailySummary(@Query('date') date?: string) { 
    return this.reportService.getDailyReport(date); 
  }
}