import { Injectable } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";

// ==================== API-RELATED ==================== //
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from "@angular/common/http";
import { BehaviorSubject, Observable, throwError, switchMap, map, retry } from "rxjs";
import { Environment } from "../../environments/environment";
import { catchError, tap } from "rxjs/operators";
import { Extract, PageLoadCount } from "../utils/pageHelper";
import { ToastrService } from "ngx-toastr";

@Injectable({
    providedIn: "root",
})
export class AuthService {
    constructor(
        private http: HttpClient,
        private route: ActivatedRoute,
        private toastr: ToastrService,
        private router: Router,
        private extract: Extract,
    ) {}
    private authUrl = Environment.apiUrl + "UserAccount";
    private baseUrl = Environment.apiUrl;
    private currentUserSubject = new BehaviorSubject<any>(null);
    currentUser$: any = this.currentUserSubject.asObservable();

    login(email: string, password: string): Observable<any> {
        const url = this.authUrl + "/Login";
        const payload = { email, password };

        return this.http.post(url, payload, { withCredentials: true }).pipe(
            tap((user: any) => {
                this.currentUserSubject.next(user);
                localStorage.setItem("shared", user.content.shared);
            }),
            catchError((err) => this.handleError(err, false)),
        );
    }

    logout(count: PageLoadCount) {
            const url = Environment.apiUrl + "UserAccount/Logout";
            this.http
                .get(url, { withCredentials: true })
                .pipe(
                    map((data) => data),
                    retry(3),
                    catchError((err) => throwError(() => err)),
                )
                .subscribe({
                    next: (res: any) => {
                        count.setCount(0);
                        this.toastr.success("You have successfully logged out.");
    
                        localStorage.removeItem("shared");
                        window.location.reload();
                    },
                    error: (err) => this.handleError(err),
                });
        }

    forgotPassword(email: string): Observable<any> {
        const url = this.baseUrl + `UserAccount/forgot-password/${email}`;

        return this.http.post(url, {}, { withCredentials: true }).pipe(
            tap((user: any) => {
                this.currentUserSubject.next(user);
            }),
            catchError((err) => this.handleError(err)),
        );
    }

    changePassword(userId: any, token: any, password: string): Observable<any> {
        const valid = false;
        const validateUrl = `${this.authUrl}/reset`;

        return this.http.get<any>(validateUrl, { params: { userId: userId ?? "", token: token ?? "" } }).pipe(
            switchMap((res) => {
                if (res?.content == true) {
                    const url = `${this.authUrl}/Success/${userId}`;
                    const payload = { password, token };

                    return this.http.post(url, payload).pipe(
                        tap((user: any) => {
                            this.currentUserSubject.next(user);
                        }),
                        catchError((err) => this.handleError(err)),
                    );
                }
                this.router.navigate(["/forgot-password"]);
                this.toastr.warning("Invalid or Expired Link", "", { timeOut: 5000 });

                return throwError(() => new Error("Invalid or expired link"));
            }),
            catchError((err) => {
                this.router.navigate(["/forgot-password"]);
                this.toastr.warning("Invalid or Expired Link");
                return throwError(() => err);
            }),
        );
    }

    handleError(error: HttpErrorResponse, reload: boolean = false, goBack: boolean = false) {
        let errorMessage = "Something went wrong. Please try again later.";

        if (error.error instanceof ErrorEvent) {
            errorMessage = error.error.message;
            console.error("Client error:", errorMessage);
        } else {
            if (error.error?.content) errorMessage = error.error.content;
            else if (error.error?.message) errorMessage = error.error.message;
            else if (error.message) errorMessage = error.message;
            else errorMessage = `Server error`;
        }

        // if (error.status !== undefined || error.status === 0 || error.status === "0")
        //     this.toastr.error("Server error", "", { timeOut: 5000 });
        if (error.status >= 400) this.toastr.error(errorMessage, "", { timeOut: 5000 });
        if (reload)
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        if (goBack)
            setTimeout(() => {
                history.back();
            }, 1000);

        return throwError(() => errorMessage);
    }

    getCurrentUser() {
        return this.currentUserSubject.value;
    }

    getToken() {
        return "my_token";
    }
}
