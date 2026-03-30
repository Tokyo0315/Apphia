import { ResolveFn, Resolve, ActivatedRouteSnapshot } from "@angular/router";
import { Injectable } from "@angular/core";
import { catchError, Observable } from "rxjs";
import { UserAccountService } from "../../../services/view.service";
import { ToastrService } from "ngx-toastr";
import { of } from "rxjs";

@Injectable({
    providedIn: "root",
})
export class UserAccountResolver implements Resolve<any> {
    constructor(private userAccountService: UserAccountService) {}

    resolve(route: ActivatedRouteSnapshot): Observable<any> {
        const isActive = route.params["isActive"] ?? 1;
        const pageNumber = route.params["pageNumber"] ?? 1;
        const pageSize = route.params["pageSize"] ?? 10;
        const filter = route.params["filter"] ?? "";
        const sort = route.params["sort"] ?? "";

        return this.userAccountService.UserAccountRead(isActive, pageNumber, pageSize).pipe(
            catchError((err) => {
                console.error("Resolver error:", err);
                return of({ content: [] });
            }),
        );
    }
}
// export const roldeDataResolver: ResolveFn<boolean> = (route, state) => {
//     constructor(private roleService: RoleService)
// };
