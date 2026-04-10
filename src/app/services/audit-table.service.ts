import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiService } from './api.service';
import { DateUtils } from '../utils/date.utils';

@Injectable({ providedIn: 'root' })
export class AuditTableService {
  
    constructor(private api: ApiService) {}

  loadAuditData(type: string, pageSize: number, pageNumber: number, filter: string, startDate: string, endDate: string) {
    return this.api.getData<{
      data: any[];
      totalCount: number;
      pageNumber: number;
      pageSize: number;
    }>(
      `Audit/${type}?pageSize=${pageSize}&pageNumber=${pageNumber}&filter=${filter}&from=${startDate}&to=${endDate}`
    ).pipe(
      map(res => ({
        ...res,
        data: res.data.map(item => ({
          ...item,
          createdDate: DateUtils.formatDate(item?.createdDate),
        }))
      }))
    );
  }

  filterData(term: string, data: any[]) {
    if (!term) return [...data];
    const lower = term.toLowerCase();

    return data.filter(item =>
      Object.values(item).some(value =>
        value?.toString().toLowerCase().includes(lower)
      )
    );
  }   
}
