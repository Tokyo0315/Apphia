import { Component } from "@angular/core";
import { NgxChartsModule } from "@swimlane/ngx-charts";

// ==================== API-RELATED ==================== //
import { Environment } from "../../../../environments/environment";

import { HttpClient, HttpParams } from "@angular/common/http";
import { catchError, map, retry, throwError } from "rxjs";

import { AuthService } from "../../../services/auth.service";

@Component({
    selector: "app-dashboard",
    imports: [NgxChartsModule],
    templateUrl: "./dashboard.component.html",
    styleUrl: "./dashboard.component.css",
})
export class DashboardComponent {
    // #region ============================== VARIABLES ============================== //
    url: string = Environment.apiUrl + "Dashboard/";
    domain: string = Environment.domain;

    dashboardDate: Record<string, string> = {
        publicFacingDate: new Date().toISOString().split("T")[0],
    };

    // ========== PUBLIC FACING ========== //
    LegendPosition: any;

    Pages = [
        { name: "/home", value: 1200 },
        { name: "/about", value: 950 },
        { name: "/pricing", value: 780 },
        { name: "/contact", value: 640 },
        { name: "/blog", value: 1100 },
        { name: "/services", value: 870 },
        { name: "/faq", value: 430 },
        { name: "/careers", value: 520 },
    ];

    Devices = [
        { name: "PC", value: 1200 },
        { name: "Phone", value: 950 },
    ];
    Countries = [
        { name: "Philippines", value: 1200 },
        { name: "Japan", value: 1200 },
    ];
    Engagements = [
        { name: "Total Time", value: 1200 },
        { name: "Active Time", value: 950 },
    ];

    deviceLabelFormatting = (label: string): string => {
        const item = this.Devices.find((d) => d.name === label);
        if (!item) return label;

        // Calculate percentage
        const total = this.Devices.reduce((sum, d) => sum + d.value, 0);
        const percent = total > 0 ? ((item.value / total) * 100).toFixed(0) : "0";

        return ` - ${label} (${percent}%) - `;
    };
    countryLabelFormatting = (label: string): string => {
        const item = this.Countries.find((d) => d.name === label);
        if (!item) return label;

        // Calculate percentage
        const total = this.Countries.reduce((sum, d) => sum + d.value, 0);
        const percent = total > 0 ? ((item.value / total) * 100).toFixed(0) : "0";

        return ` - ${label} (${percent}%) - `;
    };
    // #endregion ============================== VARIABLES ============================== //

    // #region ============================== FUNCTIONS ============================== //
    constructor(
        private http: HttpClient,
        private authService: AuthService,
    ) {}
    ngOnInit() {
        this.loadPages(this.dashboardDate["publicFacingDate"]);
        this.loadDevices(this.dashboardDate["publicFacingDate"]);
        this.loadCountries(this.dashboardDate["publicFacingDate"]);
        this.loadEngagements(this.dashboardDate["publicFacingDate"]);
    }

    onDateChange(event: any, dateType: string) {
        this.dashboardDate[dateType] = event.target.value;

        if (dateType === "publicFacingDate") {
            this.loadPages(this.dashboardDate["publicFacingDate"]);
            this.loadDevices(this.dashboardDate["publicFacingDate"]);
            this.loadCountries(this.dashboardDate["publicFacingDate"]);
            this.loadEngagements(this.dashboardDate["publicFacingDate"]);
        }
    }

    // ========== PUBLIC FACING ========== //
    loadPages(selectedDate: string) {
        this.http
            .get(`${this.url}Read/Pages/${selectedDate}/${this.domain}`, { withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
            )
            .subscribe({
                next: (res: any) => (this.Pages = res.content),
                error: (err) => this.authService.handleError(err),
            });
    }
    loadDevices(selectedDate: string) {
        this.http
            .get(`${this.url}Read/Devices/${selectedDate}/${this.domain}`, { withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
            )
            .subscribe({
                next: (res: any) => (this.Devices = res.content),
                error: (err) => this.authService.handleError(err),
            });
    }
    loadCountries(selectedDate: string) {
        this.http
            .get(`${this.url}Read/Countries/${selectedDate}/${this.domain}`, { withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
            )
            .subscribe({
                next: (res: any) => (this.Countries = res.content),
                error: (err) => this.authService.handleError(err),
            });
    }
    loadEngagements(selectedDate: string) {
        this.http
            .get(`${this.url}Read/Engagements/${selectedDate}/${this.domain}`, { withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
            )
            .subscribe({
                next: (res: any) => (this.Engagements = res.content),
                error: (err) => this.authService.handleError(err),
            });
    }
    // #endregion ============================== FUNCTIONS ============================== //
}
