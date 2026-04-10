import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiService } from './api.service';
import { DateUtils } from '../utils/date.utils';

@Injectable({ providedIn: 'root' })
export class AuditExportService {
  constructor(private api: ApiService) {}

  /**
   * Fetches audit data for export based on type and date range
   * and formats the createdDate similarly to AuditTableService
   */
  exportAuditData(type: string, startDate: string, endDate: string, filter: string = '') {
    return this.api
      .getData<any[]>(`Audit/all/${type}?from=${startDate}&to=${endDate}&filter=${filter}`)
      .pipe(
        map(data =>
          data.map(item => ({
            ...item,
            createdDate: DateUtils.formatDate(item?.createdDate),
          }))
        )
      );
  }
}
