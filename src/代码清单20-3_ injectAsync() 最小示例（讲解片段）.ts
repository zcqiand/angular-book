import { injectAsync } from '@angular/core';
import { ExporterService } from './exporter.service';

export class ReportService {
  private readonly exporter = injectAsync(async () => ExporterService);
}