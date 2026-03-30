import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../../../services/auth.service";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { CommonModule } from "@angular/common";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

@Component({
    selector: "app-forgot-password",
    standalone: true,
    imports: [FormsModule, CommonModule, MatProgressSpinnerModule],
    templateUrl: "./forgot-password.component.html",
    styleUrl: "./forgot-password.component.css",
})
export class ForgotPasswordComponent {
    email: string = "";
    loading: boolean = false;

    constructor(
        private authService: AuthService,
        private route: Router,
        private toastr: ToastrService,
    ) {}

    forgotPassword() {
        if (!this.email) {
            this.toastr.error("Username is required.");
            return;
        }
        this.loading = true;
        this.authService.forgotPassword(this.email).subscribe({
            next: (res) => {
                this.loading = false;
                this.route.navigate(["/login"]);
                this.toastr.success("Successfully sent resent link to " + res.content.email);
                // Handle successful login, e.g., redirect to dashboard
            },
            error: (err) => this.authService.handleError(err),
        });
    }

    goToLogin() {
        this.route.navigate(["/login"]);
    }
}
