import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../../../services/auth.service";
import { Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { Environment } from "../../../../environments/environment";

declare const grecaptcha: any;

@Component({
    selector: "app-login",
    standalone: true,
    imports: [FormsModule, CommonModule, MatProgressSpinnerModule],
    templateUrl: "./login.component.html",
    styleUrl: "./login.component.css",
})
export class LoginComponent implements OnInit {
    email: string = "";
    password: string = "";
    loading: boolean = false;

    // Recaptcha
    captchaResolved = false;
    captchaToken: string | null = null;
    captchaError: boolean = false;

    // Environment Vars
    googleCaptchaSiteKey = Environment.googleCaptchaSiteKey;

    // UI
    showPassword: boolean = false;

    ngOnInit() {
        setTimeout(() => {
            if (grecaptcha) {
                grecaptcha.render("recaptcha", {
                    sitekey: this.googleCaptchaSiteKey,
                    callback: (token: string) => this.onCaptchaResolved(token),
                });
            }
        }, 0);
    }

    onCaptchaResolved(token: any) {
        this.captchaToken = token;
        this.captchaResolved = !!token;
        this.captchaError = false;
    }

    constructor(
        private authService: AuthService,
        private route: Router,
        private toastr: ToastrService,
    ) {}

    toggleShowPassword() {
        this.showPassword = !this.showPassword;
    }

    login() {
        this.captchaError = false;
        if (!this.captchaResolved || !this.captchaToken) {
            this.captchaError = true;
            this.toastr.warning("Please verify the reCAPTCHA first.");
            return;
        }

        this.loading = true;
        this.authService.login(this.email, this.password).subscribe({
            next: (res) => {
                this.loading = false;
                this.route.navigate(["/tabs/dashboard"]);
                this.toastr.success(
                    "Welcome " +
                        (res.content.firstname?.toUpperCase() || "") +
                        " " +
                        (res.content.lastname?.toUpperCase() || ""),
                );
            },
            error: (err) => (this.loading = false),
        });
    }

    goToForgotPassword() {
        this.route.navigate(["/forgot-password"]);
    }
}
