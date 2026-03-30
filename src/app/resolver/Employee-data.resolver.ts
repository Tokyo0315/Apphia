import { ResolveFn, Resolve, ActivatedRouteSnapshot } from "@angular/router";
import { Injectable } from "@angular/core";
import { catchError, Observable } from "rxjs";
import { EmployeeInformationService } from "../services/view.service";
import { ToastrService } from "ngx-toastr";
import { of } from "rxjs";

@Injectable({
    providedIn: "root",
})
export class EmployeeDataResolver implements Resolve<any> {
    constructor(private userAccountService: EmployeeInformationService) {}

    resolve(route: ActivatedRouteSnapshot): Observable<any> {
        return this.userAccountService.ReadEmployee().pipe(
            catchError((err) => {
                console.error("Resolver error:", err);
                return of({ content: [] });
            }),
        );
    }
}
