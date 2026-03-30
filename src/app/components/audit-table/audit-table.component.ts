import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Subject, debounceTime } from "rxjs";

import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { MatInputModule } from "@angular/material/input";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatNativeDateModule } from "@angular/material/core";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

import { MatTableComponent } from "../mat-table/mat-table.component";
import { MatPaginatorComponent } from "../mat-paginator/mat-paginator.component";

import { columnLabels } from "./audit-table.types";
import { DateUtils } from "../../utils/date.utils";
import { exportAuditCsv } from "../../utils/audit-export.utils";
import { AuditTableService } from "../../services/audit-table.service";
import { AuditExportService } from "../../services/audit-export.service";

@Component({
    selector: "app-audit-table",
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatFormFieldModule,
        MatSelectModule,
        MatInputModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatTableComponent,
        MatPaginatorComponent,
        MatProgressSpinnerModule,
    ],
    templateUrl: "./audit-table.component.html",
})
export class AuditTableComponent implements OnInit {
    auditTypes = [
        { value: "SectionFormatting", viewValue: "Section Formatting" },
        { value: "UserAccount", viewValue: "User Account" },
        { value: "Role", viewValue: "Role" },
        { value: "SetupSecurity", viewValue: "Setup Security" },
        { value: "EmailRecepient", viewValue: "Email Recepient" },
        { value: "Contact", viewValue: "Contact" },
        { value: "CareerVacancy", viewValue: "Career Vacancy" },
        { value: "Applicant", viewValue: "Applicant" },
    ];

    displayedColumns = [
        "id",
        "action",
        "details",
        "actionByUserId",
        "actionByEmail",
        "actionByRoleId",
        "actionByRole",
        "actionByName",
        "createdDate",
    ];

    columnLabels = columnLabels;

    auditData: any[] = [];
    filteredData: any[] = [];

    today = new Date();
    startDate = new Date();
    endDate = new Date();
    formattedStartDate = "";
    formattedEndDate = "";
    selectedAuditType = "";
    searchTerm = "";

    totalItems = 0;
    pageSize = 10;
    pageNumber = 1;

    actionLoading = false;

    private searchSubject = new Subject<string>();

    constructor(
        private auditService: AuditTableService,
        private auditExportService: AuditExportService,
    ) {}

    ngOnInit(): void {
        this.selectedAuditType = this.auditTypes[0].value;
        this.formattedStartDate = DateUtils.formatToDash(this.startDate);
        this.formattedEndDate = DateUtils.formatToDash(this.endDate);

        this.loadData();

        // Reactive search
        this.searchSubject.pipe(debounceTime(300)).subscribe((term) => {
            this.applyFilter(term);
        });
    }

    onDateChange(field: "startDate" | "endDate", date: Date) {
        if (!date) return;
        this[field] = date;
        const formattedField = field === "startDate" ? "formattedStartDate" : "formattedEndDate";
        this[formattedField] = DateUtils.formatToDash(date);
        this.loadData();
    }

    isEndDateValid(): boolean {
        if (!this.endDate || !this.startDate) return true;
        return this.endDate >= this.startDate;
    }

    onSearchChange(term: string) {
        this.searchTerm = term;
        this.searchSubject.next(term);
    }

    onPageChange(event: any) {
        this.pageSize = event.pageSize;
        this.pageNumber = event.pageIndex + 1;
        this.loadData();
    }

    loadData() {
        this.actionLoading = true;
        this.auditService
            .loadAuditData(
                this.selectedAuditType,
                this.pageSize,
                this.pageNumber,
                this.formattedStartDate,
                this.formattedEndDate,
            )
            .subscribe({
                next: (res) => {
                    this.auditData = res.data;
                    this.applyFilter(this.searchTerm);
                    this.totalItems = res.totalCount;
                    this.actionLoading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.actionLoading = false;
                },
            });
    }

    private applyFilter(term: string) {
        this.filteredData = this.auditService.filterData(term, this.auditData);
    }

    exportToCsv() {
        this.actionLoading = true;
        this.auditExportService
            .exportAuditData(this.selectedAuditType, this.formattedStartDate, this.formattedEndDate)
            .subscribe({
                next: (data: any[]) => {
                    const startDateTrimmed = DateUtils.toYYYYMMDD(this.formattedStartDate);
                    const endDateTrimmed = DateUtils.toYYYYMMDD(this.formattedEndDate);
                    const fileName = `Audit_${this.selectedAuditType}_${startDateTrimmed}-${endDateTrimmed}.csv`;

                    // Use your existing utility to export CSV
                    exportAuditCsv(data, this.displayedColumns, this.columnLabels, fileName);

                    this.actionLoading = false;
                },
                error: (err: any) => {
                    console.error("Export failed", err);
                    this.actionLoading = false;
                },
            });
    }
}
