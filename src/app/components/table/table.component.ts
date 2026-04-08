import { CommonModule } from "@angular/common";
import { Component, ElementRef, HostListener, Input, EventEmitter, Output } from "@angular/core";
import { RouterModule } from "@angular/router";
import { AngularSvgIconModule } from "angular-svg-icon";

import { Subject } from "rxjs";
import { debounceTime, finalize } from "rxjs/operators";

// ==================== COMPONENTS ==================== //
import { LoadingComponent } from "../loading/loading.component";
import { CrudModalComponent } from "../crud-modal/crud-modal.component";
import { ModalComponent } from "../modal/modal.component";
import { RouteToWorkflowModalComponent } from "../route-to-workflow-modal/route-to-workflow-modal.component";
import { ApprovalStatusModalComponent } from "../approval-status-modal/approval-status-modal.component";

// ==================== INTERFACES ==================== //
import { SortItem } from "../../interfaces/sorts";
import { PageItem } from "../../interfaces/pages";

// ==================== SETTINGS ==================== //
import { SETTINGS } from "./config/settings";
import { FILTERS } from "./config/filters";

// ==================== API-RELATED ==================== //
import { Environment } from "../../../environments/environment";

import { HttpClient, HttpParams } from "@angular/common/http";
import { catchError, map, retry, throwError } from "rxjs";

import { AuthService } from "../../services/auth.service";
import { ToastrService } from 'ngx-toastr';
import { Extract } from "../../utils/pageHelper";

@Component({
    selector: "app-table",
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        AngularSvgIconModule,
        LoadingComponent,
        CrudModalComponent,
        ModalComponent,
        RouteToWorkflowModalComponent,
        ApprovalStatusModalComponent,
    ],
    templateUrl: "./table.component.html",
    styleUrl: "./table.component.css",
})
export class TableComponent {
    // #region ============================== VARIABLES ============================== //
    // =============== PAGE =============== //
    @Input() page!: Record<string, any>;
    isLoading = true;
    isRestore = false;
    environment = Environment.apiUrl.replace("/api", "");

    // =============== FILTERING =============== //
    filters!: string;
    filterChange!: Subject<string>;

    filterQuery: string = "";
    sortQuery: SortItem[] = [];

    // =============== TABLE =============== //
    headers: string[] = [];
    contents: any[] = [];
    commands: any[] = [
        {
            label: "Update Page",
            color_class: "bg-[#D781A5] hover:bg-[#AC6784]",
            icon: "assets/icon_grapesjs.svg",
            is_restore: false,
        },
        {
            label: "Update",
            color_class: "bg-[#28965A] hover:bg-[#207848] disabled:bg-[#53ab7b]",
            icon: "assets/icon_update.svg",
            is_restore: false,
        },
        {
            label: "Read",
            color_class: "bg-[#283396] hover:bg-[#202978] disabled:bg-[#535cab]",
            icon: "assets/icon_read.svg",
            is_restore: false,
        },
        {
            label: "Delete",
            color_class: "bg-[#962828] hover:bg-[#782020] disabled:bg-[#ab5353]",
            icon: "assets/icon_delete.svg",
            is_restore: false,
        },
        {
            label: "Restore",
            color_class: "bg-[#ffcd29] hover:bg-[#cca421] disabled:bg-[#ffd754]",
            icon: "assets/icon_restore.svg",
            is_restore: true,
        },
    ];
    objects = Object.keys;

    // ===== DEFAUTLS ===== //
    affectedPolicies: string[] = ["Role", "UserAccount"];
    affectedCommands: string[] = ["Update", "Delete"];

    // =============== MODAL =============== //
    openCRUDModal = false;
    openModal = false;
    openRouteModal = false;
    openApprovalStatusModal = false;
    routeModalContent: Record<string, any> = {};
    approvalStatusContent: Record<string, any> = {};
    icon: string = "";
    action: string = "";
    content: Record<string, any> = {};
    message: Record<string, any> = {};
    rpc: any;

    // =============== PAGINATION =============== //
    @Output() pageChanged = new EventEmitter<PageItem>();
    isOpen = false;
    dropdownAbove = false;

    itemsPerPage: number[] = [10, 20, 50, 100];
    noOfItems = 10;
    pageNumber = 1;
    pageSize = 10;
    totalItems = 0;

    paginationControls: string[] = ["assets/icon_previous.svg", "assets/icon_next.svg"];
    // #endregion ============================== VARIABLES ============================== //

    // #region ============================== FUNCTIONS ============================== //
    constructor(
        private eRef: ElementRef,
        private http: HttpClient,
        private authService: AuthService,
        private extract: Extract,
        private toastr: ToastrService,
    ) {}

    loadRoles() {
        const shared = localStorage.getItem("shared");
        this.extract.setUser(shared);
        const sharedData = this.extract.getShared(this.extract.getUser());
        this.extract.setUserId(sharedData[0]);
        this.extract.setRoles(JSON.parse(sharedData[1]));

        const roleId = this.extract.getRoles();
        const url = Environment.apiUrl + "Role/ReadIndividual/" + roleId;

        this.http
            .get(url, { withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
            )
            .subscribe({
                next: (res: any) => {
                    const policies = res.content?.policyControls ?? [];
                    const normalizedPageName = this.page["label"].toLowerCase().replace(/\s+/g, "_");

                    if (this.page["label"] === "Workflow Process") {
                        this.rpc =
                            policies.find((role: any) => role.name === "workflow") ||
                            policies.find((role: any) => role.name === normalizedPageName);
                    } else {
                        this.rpc = policies.find((role: any) => role.name === normalizedPageName);
                    }
                },
                error: (err) => this.authService.handleError(err),
            });
    }
    ngOnInit(): void {
        this.loadRoles();

        this.filters = FILTERS[this.page["label"]];
        this.headers = this.buildHeaders();

        this.filterChange = new Subject<string>();
        this.filterChange.pipe(debounceTime(300)).subscribe((value) => {
            this.filterQuery = value;
            this.handleRead();
        });
    }
    ngAfterViewInit() {
        this.handleRead();
    }

    async delay(ms: number) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    // =============== PAGE =============== //
    setRestoreTable() {
        this.isRestore = !this.isRestore;
        this.headers = this.buildHeaders();
        (document.getElementById("search") as HTMLInputElement).value = "";

        this.noOfItems = 10;

        this.pageNumber = 1;
        this.pageSize = 10;
        this.filterQuery = "";
        this.sortQuery = [];
        this.totalItems = 0;

        this.handleRead();
    }

    // =============== FILTERING =============== //
    setSearch(event: Event): void {
        this.filterChange.next((event.target as HTMLInputElement).value);
    }
    toggleSort(column: string) {
        if (column === "Actions" || column === "") return;

        let index = this.sortQuery.findIndex((sort) => sort.column === column);

        if (index !== -1) {
            if (this.sortQuery[index].direction === "DESC") this.sortQuery.splice(index, 1);
            else this.sortQuery[index].direction = "DESC";
        } else this.sortQuery.push({ column, direction: "ASC" });

        this.handleRead();
    }
    getMatchingSortItem(header: string): SortItem | undefined {
        return this.sortQuery.find((item) => item.column === header);
    }

    // =============== TABLE =============== //
    getFirstObjectKey(content: any): string | null {
        const keys = Object.keys(content);
        return keys.length ? keys[0] : null; // Returns the first key or null if content is empty
    }
    fieldMatch(column: string): boolean {
        return this.headers.map((f) => f.replace(/\s+/g, "")).some((f) => new RegExp(`^${f}$`, "i").test(column));
    }

    buildHeaders(): string[] {
        const base = [...SETTINGS(this.page["label"], this.isRestore), "Actions"];
        const hasExtraColumn =
            this.page["label"] === "Section Formatting" &&
            !this.isRestore;
        return hasExtraColumn ? [...base, ""] : base;
    }

    get dataHeaders(): string[] {
        return this.headers.filter((h) => h !== "Actions" && h !== "");
    }

    get hasCrudColumnSeparate(): boolean {
        return (
            this.page["label"] === "Section Formatting" &&
            !this.isRestore
        );
    }

    getCellValue(content: Record<string, any>, header: string): any {
        const normalizedHeader = header.replace(/\s+/g, "").toLowerCase();
        const keys = Object.keys(content).filter((k) => this.fieldMatch(k));
        for (const k of keys) {
            if (k.replace(/\s+/g, "").toLowerCase() === normalizedHeader) return content[k];
        }
    }

    private getApprovalStatus(content: Record<string, any>): string {
        const directKeys = ["approvalStatus", "ApprovalStatus", "approvalStatus"];

        for (const key of directKeys) {
            if (content[key] != null) return String(content[key]);
        }

        const fromHeader = this.getCellValue(content, "Approval Status");
        return fromHeader ? String(fromHeader) : "";
    }

    private getWorkflowStatus(content: Record<string, any>): string {
        const directKeys = ["status", "Status", "workflowStatus", "WorkflowStatus"];

        for (const key of directKeys) {
            if (content[key] != null) return String(content[key]);
        }

        const fromHeader = this.getCellValue(content, "Status");
        return fromHeader ? String(fromHeader) : "";
    }

    private isSectionFormatting(): boolean {
        return this.page["label"] === "Section Formatting";
    }

    private isCareerVacancies(): boolean {
        return false;
    }

    // ===== BUTTON VISIBILITY BASED ON APPROVAL STATUS ===== //
    showGrapejs(content: Record<string, any>): boolean {
        if (!this.isSectionFormatting()) return false;
        const status = this.getApprovalStatus(content);
        return ["", "Saved", "Recalled", "Fully Approved", "Posted", "Disapproved"].includes(status);
    }

    showRoute(content: Record<string, any>): boolean {
        const status = this.getApprovalStatus(content);
        return ["Saved", "Recalled", "Disapproved"].includes(status);
    }

    showRemind(content: Record<string, any>): boolean {
        const status = this.getApprovalStatus(content);
        return status === "For Review/Approval";
    }

    showRecall(content: Record<string, any>): boolean {
        const status = this.getApprovalStatus(content);
        return status === "For Review/Approval";
    }

    showPost(content: Record<string, any>): boolean {
        if (!this.isSectionFormatting() && !this.isCareerVacancies()) return false;
        const status = this.getApprovalStatus(content);
        return status === "Fully Approved";
    }

    showCrudCommand(commandLabel: string, content: Record<string, any>): boolean {
        if (this.page["label"] === "Workflow Process") {
            const workflowStatus = this.getWorkflowStatus(content);
            const isView = commandLabel === "Read";

            if (workflowStatus === "Active") return isView;

            return true;
        }

        const status = this.getApprovalStatus(content);
        const label = commandLabel;

        const isView = label === "Read";
        const isEditOrUpdate = label === "Update";
        const isDelete = label === "Delete";

        // In Restore view, always show the Restore button (when user has restore permission)
        const isRestore = label === "Restore";
        if (this.isRestore && isRestore) {
            return true;
        }

        switch (status) {
            case "Saved":
                return isEditOrUpdate || isDelete || isView;
            case "For Review/Approval":
                return isView;
            case "Recalled":
                return isEditOrUpdate || isDelete || isView;
            case "Fully Approved":
                return isEditOrUpdate || isDelete || isView;
            case "Posted":
                return isEditOrUpdate ||isDelete || isView;
            case "Disapproved":
                return isEditOrUpdate || isDelete || isView;
            default:
                return true;
        }
    }

    downloadFile(id: number) {
        const url = Environment.apiUrl + "applicant/readresume/" + id;
        this.http.get(url, { responseType: "blob", withCredentials: true }).subscribe((blob) => {
            const blobUrl = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = blobUrl;
            a.download = "file.pdf"; // set file name
            a.click();

            window.URL.revokeObjectURL(blobUrl);
        });
    }

    handleRead() {
        this.isLoading = true;
        const url = `${Environment.apiUrl + this.page["key"]}/Read`;
        const params = new HttpParams()
            .set("isActive", this.isRestore ? 0 : 1)
            .set("pageNumber", this.pageNumber)
            .set("pageSize", this.pageSize)
            .set("filter", this.filterQuery)
            .set(
                "sort",
                this.sortQuery.map((query) => `${query.column.replace(/\s+/g, "")} ${query.direction}`).join(", "),
            );

        this.http
            .get(url, { params, withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
                finalize(() => {
                    this.delay(500).then(() => {
                        this.isLoading = false;
                    });
                }),
            )
            .subscribe({
                next: (res: any) => {
                    this.contents = res["content"];
                    this.totalItems = this.contents[0] ? this.contents[0].totalCount : 0;

                    // console.log(res["content"]);
                },
                error: (err) => this.authService.handleError(err),
            });
    }

    // =============== MODAL =============== //
    setModal(
        page: Record<string, any>,
        icon: string,
        action: string,
        content: Record<string, any>,
        message: Record<string, any>,
    ) {
        this.page = page;
        this.icon = icon;
        this.action = action;
        this.content = content;
        this.message = message;

        if (this.action === "Message") this.openModal = true;
        else this.openCRUDModal = true;
    }

    closeCRUDModal(response: Record<string, any>) {
        this.openCRUDModal = false;

        // if (response && Object.keys(response).length > 0)
        //     this.setModal(this.page, "assets/icon_save.svg", "Message", {}, response);
    }
    closeModal() {
        this.openModal = false;
    }

    openRouteModalWith(content: Record<string, any>) {
        this.routeModalContent = { ...content };
        this.openRouteModal = true;
    }

    openApprovalStatusWith(content: Record<string, any>) {
        this.approvalStatusContent = { ...content };
        this.openApprovalStatusModal = true;
    }
    closeApprovalStatus() {
        this.openApprovalStatusModal = false;
    }

    private callModuleAction(content: Record<string, any>, action: string, workflowId?: number): void {
        const moduleKey = this.page["key"];
        const id = content?.["id"];
        const userId = this.extract.getUserId();
        if (!moduleKey || id == null || userId == null) return;

        const url =
            action === "Route" && workflowId != null
                ? `${Environment.apiUrl}${moduleKey}/Route/${id}/${workflowId}/${userId}`
                : `${Environment.apiUrl}${moduleKey}/${action}/${id}/${userId}`;

        this.http
            .post(url, {}, { withCredentials: true })
            .pipe(
                retry(2),
                catchError((err) => {
                    this.authService.handleError(err);
                    return throwError(() => err);
                }),
            )
            .subscribe({
                next: () => {
                    this.handleRead();

                    // Show success toasts for Career Vacancies and Section Formatting actions
                    if (this.isSectionFormatting() || this.isCareerVacancies()) {
                        if (action === "Recall") this.toastr.success("Successfully Recalled");
                        else if (action === "Route") this.toastr.success("Successfully Routed");
                        else if (action === "Remind") this.toastr.success("Successfully Reminded");
                        else if (action === "Publish") this.toastr.success("Successfully Posted");
                    }
                },
            });
    }

    onCloseRouteModal(event: { send: boolean; workflowId?: number; content?: Record<string, any> }) {
        this.openRouteModal = false;
        if (event.send && event.workflowId != null && event.content != null) {
            this.callModuleAction(event.content, "Route", event.workflowId);
        }
    }

    callRemind(content: Record<string, any>) {
        this.callModuleAction(content, "Remind");
    }

    callRecall(content: Record<string, any>) {
        this.callModuleAction(content, "Recall");
    }

    callPublish(content: Record<string, any>) {
        this.callModuleAction(content, "Publish");
    }

    // =============== PAGINATION =============== //
    toggleDropdown(dropdownContainer: HTMLElement) {
        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            const rect = dropdownContainer.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            this.dropdownAbove = spaceBelow < 150;
        }
    }
    setItemsPerPage(items: number) {
        this.pageSize = items;
        this.pageNumber = 1;
        this.isOpen = false;

        this.handleRead();
    }
    setPage(command: string) {
        const totalPages = Math.ceil(this.totalItems / this.noOfItems);

        if (command === "previous" && this.pageNumber > 1) {
            this.pageNumber = this.pageNumber - 1;
            this.handleRead();
        } else if (command === "next" && this.pageNumber < totalPages) {
            this.pageNumber = this.pageNumber + 1;
            this.handleRead();
        }
    }
    @HostListener("document:click", ["$event"])
    clickOutside(event: Event) {
        if (this.isOpen && !this.eRef.nativeElement.contains(event.target)) this.isOpen = false;
    }
    // #endregion ============================== FUNCTIONS ============================== //
}
