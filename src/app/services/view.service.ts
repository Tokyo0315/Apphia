import { Injectable } from "@angular/core";
import { Environment } from "../../environments/environment";

// ==================== API-RELATED ==================== //
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { catchError, Observable, retry, throwError } from "rxjs";
import { AuthService } from "./auth.service";
import { Extract } from "../utils/pageHelper";

@Injectable({
    providedIn: "root",
})
export class RoleService {
    private baseRoleUrl = Environment.apiUrl + "Role/";
    private headers = new HttpHeaders({
        "Content-Type": "application/json",
        // Authorization: `Bearer ${this.authService.getToken()}`,
    });

    constructor(
        private http: HttpClient,
        private authService: AuthService,
    ) {}

    RoleRead(isActive: number, pageNumber: number, pageSize: number, filter?: string, sort?: string): Observable<any> {
        let url = `${this.baseRoleUrl}Read/${isActive}/${pageNumber}/${pageSize}`;
        if (filter) url += `/${filter}`;
        if (sort) url += `/${sort}`;
        return this.http.get(url, { withCredentials: true }).pipe(
            retry(2),
            catchError((err) => throwError(() => err)),
        );
    }
}

@Injectable({
    providedIn: "root",
})
export class UserAccountService {
    private baseRoleUrl = Environment.apiUrl + "UserAccount/";
    private headers = new HttpHeaders({
        "Content-Type": "application/json",
        // Authorization: `Bearer ${this.authService.getToken()}`,
    });

    constructor(
        private http: HttpClient,
        private authService: AuthService,
    ) {}

    UserAccountRead(
        isActive: number,
        pageNumber: number,
        pageSize: number,
        filter?: string,
        sort?: string,
    ): Observable<any> {
        let url = `${this.baseRoleUrl}Read/${isActive}/${pageNumber}/${pageSize}`;
        if (filter) url += `/${filter}`;
        if (sort) url += `/${sort}`;
        return this.http.get(url, { withCredentials: true }).pipe(
            retry(2),
            catchError((err) => throwError(() => err)),
        );
    }
}

@Injectable({ providedIn: "root" })
export class EmployeeInformationService {
    private baseCareerUrl = Environment.apiUrl + "Employee/ReadEmployee";

    constructor(
        private http: HttpClient,
        private authService: AuthService,
        private extract: Extract,
    ) {}

    ReadEmployee(): Observable<any> {
        const shared = localStorage.getItem("shared");
        const userId = this.extract.getShared(shared);
        const url = `${this.baseCareerUrl}/${userId[0]}`;
        return this.http.get(url, { withCredentials: true }).pipe(
            retry(2),
            catchError((err) => throwError(() => err)),
        );
    }
}

