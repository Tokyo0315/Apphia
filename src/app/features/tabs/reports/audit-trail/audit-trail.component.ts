import { Component } from '@angular/core';
import { AuditTableComponent } from '../../../../components/audit-table/audit-table.component';

@Component({
  selector: 'app-audit-trail',
  imports: [AuditTableComponent],
  templateUrl: './audit-trail.component.html',
  styleUrl: './audit-trail.component.css'
})
export class AuditTrailComponent {
    page: Record<string, any> = { key: "AuditTrail", label: "Audit Trail" };
}
