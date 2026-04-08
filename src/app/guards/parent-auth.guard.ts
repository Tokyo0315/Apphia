import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { HttpClient } from "@angular/common/http";
import { of } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { ToastrService } from "ngx-toastr";
import { PageLoadCount } from "../utils/pageHelper";
import { Environment } from "../../environments/environment";
import { IdleService } from "../services/idle.service";
import { MatDialog } from '@angular/material/dialog';
import { IdleTimeoutModalComponent } from "../components/idle-timeout-modal/idle-timeout-modal.component";

// export const LoginGuard: CanActivateFn = (route, state) => {
//     const http = inject(HttpClient);
//     const router = inject(Router);

//     return http.get<{authenticated: boolean}>('/api/Common/Authorize').pipe(
//         map(response => {
//             if(response.authenticated){
//                return router.parseUrl('/tabs/dashboard')
//             } else{

//             }
//         }),
//         catchError(() => {
//             return of(router.parseUrl('/login'))
//         })
//     )
// };

interface AuthResponse {
    Status: number;
    Success: boolean;
    Message?: string;
    Content?: any;
    TotalCount?: number;
}

export const LoginGuard: CanActivateFn = (route, state) => {
    const http = inject(HttpClient);
    const router = inject(Router);
    const toastr = inject(ToastrService);
    const count = inject(PageLoadCount);
    const data = localStorage.getItem("shared");

    if (count.getCount() > 1 && !data) toastr.warning("Necesarry information is missing please log in again");

    return http.get(`${Environment.apiUrl}Common/Authorize`, { withCredentials: true }).pipe(
        map((response: any) => {
            // console.log(data);
            if (response.success == true && data) return router.parseUrl("/tabs/dashboard");
            else return true;
        }),
        catchError((err) => {
            return of(true);
        }),
    );
};

export const TabsGuard: CanActivateFn = (route, state) => {
    const http = inject(HttpClient);
    const router = inject(Router);
    const toastr = inject(ToastrService);
    const idle = inject(IdleService);
    const dialog = inject(MatDialog)
    const data = localStorage.getItem("shared");

    let count = inject(PageLoadCount);
    if (count.getCount() > 1 && !data) toastr.warning("Necesarry information is missing please log in again");

    return http.get(`${Environment.apiUrl}Common/Authorize`, { withCredentials: true }).pipe(
        map((response: any) => {
            // console.log(data);

            const isFirstTime = count.getCount() < 1;
            const isValid = response.success === true && (!isFirstTime ? data : true);

            if (isValid) {
                count.setCount(1);

                if (!idle['_dialogSubscribed']) {
                    idle['_dialogSubscribed'] = true;
                    idle.startWatching();
                    idle.onIdle().subscribe(() => {
                        idle.stop = true;
                        if (!dialog.openDialogs.length) {
                            dialog.open(IdleTimeoutModalComponent, {
                                disableClose: true
                            });
                        }
                    });
                }

                return true;
            }

            return router.parseUrl("/login");
        }),
        catchError((err) => {
            return of(router.parseUrl("/login"));
        }),
    );
};

export const ChangePassGuard: CanActivateFn = (route, state) => {
    const http = inject(HttpClient);
    const router = inject(Router);
    const toastr = inject(ToastrService);
    const userId = route.paramMap.get("userId");
    const token = route.paramMap.get("token");
    const url = `${Environment.apiUrl}UserAccount/reset/`;

    return http.get<any>(url, { params: { userId: userId ?? "", token: token ?? "" } }).pipe(
        map((res) => {
            if (res?.content == true) return true;

            router.navigate(["/forgot-password"]);
            toastr.warning("Invalid or Expired Link", "", {
                timeOut: 5000,
            });

            return false;
        }),
        catchError(() => {
            router.navigate(["/forgot-password"]);
            toastr.warning("Invalid or Expired Link");

            return of(false);
        }),
    );
};
