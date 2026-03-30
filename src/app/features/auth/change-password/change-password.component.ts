import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../../../services/auth.service";
import { Router, ActivatedRoute } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { CommonModule } from "@angular/common";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

@Component({
    selector: "app-change-password",
    standalone: true,
    imports: [FormsModule, CommonModule, MatProgressSpinnerModule],
    templateUrl: "./change-password.component.html",
    styleUrl: "./change-password.component.css",
})
export class ChangePasswordComponent {
    password: string = "";
    loading: boolean = false;

    constructor(
        private authService: AuthService,
        private router: Router,
        private toastr: ToastrService,
        private route: ActivatedRoute,
    ) {}

    changePassword() {
        const userId = this.route.snapshot.paramMap.get("userId");
        const token = this.route.snapshot.paramMap.get("token");
        if (!this.password) {
            this.toastr.warning("Please enter your password.");
            return;
        }
        this.loading = true;
        this.authService.changePassword(userId, token, this.password).subscribe({
            next: (res) => {
                this.loading = false;
                this.router.navigate(["/login"]);
                this.toastr.success("Your password has been successfully changed.");
                // Handle successful login, e.g., redirect to dashboard
            },
            error: (err) => this.authService.handleError(err),
        });
    }

    goToLogin() {
        this.router.navigate(["/login"]);
    }
}
