import { Injectable } from "@angular/core";
import { Router } from "@angular/router";

@Injectable({ providedIn: "root" })
export class pageRefresher {
    constructor(private router: Router) {}

    refreshCurrentPage() {
        const currentUrl = this.router.url;
        this.router.navigateByUrl("/", { skipLocationChange: true }).then(() => {
            this.router.navigate([currentUrl]);
        });
    }

    refreshWholePage() {
        window.location.reload();
    }
}
