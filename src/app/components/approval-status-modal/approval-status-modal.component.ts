import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { AngularSvgIconModule } from "angular-svg-icon";
import { HttpClient } from "@angular/common/http";
import { catchError, map, retry, throwError } from "rxjs";

import { Environment } from "../../../environments/environment";
import { AuthService } from "../../services/auth.service";

@Component({
    selector: "app-approval-status-modal",
    standalone: true,
    imports: [CommonModule, AngularSvgIconModule],
    templateUrl: "./approval-status-modal.component.html",
    styleUrl: "./approval-status-modal.component.css",
})
export class ApprovalStatusModalComponent implements OnInit {
    @Input() content: Record<string, any> = {};
    @Input() page: Record<string, any> = {};
    @Output() closeApprovalStatusModal = new EventEmitter<void>();

    approvalData: any = null;
    isLoading = true;

    constructor(
        private http: HttpClient,
        private authService: AuthService,
    ) {}

    ngOnInit(): void {
        this.loadApprovalStatus();
    }

    loadApprovalStatus(): void {
        const sectionFormattingId = this.content?.["id"];
        if (sectionFormattingId == null) return;

        const moduleKey = this.page["key"];
        const apiUrl = `${Environment.apiUrl}${moduleKey}/ReadApprovalStatus/${sectionFormattingId}`;

        this.http
            .get(apiUrl, { withCredentials: true })
            .pipe(
                map((response: any) => response?.content ?? null),
                retry(3),
                catchError((error) => {
                    this.authService.handleError(error);
                    return throwError(() => error);
                }),
            )
            .subscribe({
                next: (approvalData: any) => {
                    this.approvalData = approvalData;
                    this.isLoading = false;
                },
                error: () => {
                    this.isLoading = false;
                },
            });
    }

    close(): void {
        this.closeApprovalStatusModal.emit();
    }

    getStatusColor(status: string): string {
        switch (status) {
            case "Approved":
                return "text-green-700";
            case "Disapproved":
                return "text-red-600";
            case "Pending":
                return "text-yellow-600";
            default:
                return "text-gray-600";
        }
    }
}
