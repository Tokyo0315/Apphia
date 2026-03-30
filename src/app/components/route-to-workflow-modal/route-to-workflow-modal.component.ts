import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { AngularSvgIconModule } from "angular-svg-icon";
import { HttpClient, HttpParams } from "@angular/common/http";
import { catchError, map, retry, throwError } from "rxjs";

import { Environment } from "../../../environments/environment";
import { AuthService } from "../../services/auth.service";

@Component({
    selector: "app-route-to-workflow-modal",
    standalone: true,
    imports: [CommonModule, AngularSvgIconModule],
    templateUrl: "./route-to-workflow-modal.component.html",
    styleUrl: "./route-to-workflow-modal.component.css",
})
export class RouteToWorkflowModalComponent implements OnInit {
    @Input() content: Record<string, any> = {};
    @Input() page: Record<string, any> = {};
    @Output() closeRouteModal = new EventEmitter<{
        send: boolean;
        workflowId?: number;
        content?: Record<string, any>;
    }>();

    workflows: any[] = [];
    selectedWorkflowId: number | null = null;
    selectedWorkflow: any = null;
    loadingWorkflows = true;
    loadingApprovers = false;

    constructor(
        private http: HttpClient,
        private authService: AuthService,
    ) {}

    ngOnInit(): void {
        this.loadWorkflows();
    }

    loadWorkflows(): void {
        this.loadingWorkflows = true;
        const url = `${Environment.apiUrl}Workflow/Read`;
        const params = new HttpParams()
            .set("isActive", "1")
            .set("pageNumber", "1")
            .set("pageSize", "100")
            .set("filter", "")
            .set("sort", "");

        this.http
            .get(url, { params, withCredentials: true })
            .pipe(
                map((res: any) => (Array.isArray(res?.content) ? res.content : [])),
                retry(3),
                catchError((err) => {
                    this.authService.handleError(err);
                    return throwError(() => err);
                }),
            )
            .subscribe({
                next: (list: any[]) => {
                    this.workflows = (list || []).filter((item: any) => item.id !== undefined);
                    this.loadingWorkflows = false;
                },
                error: () => {
                    this.loadingWorkflows = false;
                },
            });
    }

    onWorkflowChange(workflowId: number | null): void {
        this.selectedWorkflowId = workflowId;
        this.selectedWorkflow = null;
        if (workflowId == null) return;

        this.loadingApprovers = true;
        const url = `${Environment.apiUrl}Workflow/ReadIndividual/${workflowId}`;

        this.http
            .get(url, { withCredentials: true })
            .pipe(
                map((data: any) => data?.content ?? null),
                retry(3),
                catchError((err) => {
                    this.authService.handleError(err);
                    return throwError(() => err);
                }),
            )
            .subscribe({
                next: (workflow: any) => {
                    this.selectedWorkflow = workflow;
                    this.loadingApprovers = false;
                },
                error: () => {
                    this.loadingApprovers = false;
                },
            });
    }

    getApprovers(): any[] {
        if (!this.selectedWorkflow || !Array.isArray(this.selectedWorkflow.workflowApprovers)) return [];
        return this.selectedWorkflow.workflowApprovers;
    }

    close(): void {
        this.closeRouteModal.emit({ send: false });
    }

    send(): void {
        if (this.selectedWorkflowId == null) return;
        this.closeRouteModal.emit({
            send: true,
            workflowId: this.selectedWorkflowId,
            content: this.content,
        });
    }
}
