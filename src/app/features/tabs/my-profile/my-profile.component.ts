import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";

import {
    AbstractControl,
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators,
} from "@angular/forms";

// ==================== API-RELATED ==================== //
import { Environment } from "../../../../environments/environment";

import { HttpClient } from "@angular/common/http";
import { AuthService } from "../../../services/auth.service";
import { catchError, finalize, map, retry, throwError } from "rxjs";

import { ToastrService } from "ngx-toastr";
import { pageRefresher } from "../../../utils/pageReferesher";
import { Extract } from "../../../utils/pageHelper";

// ==================== COMPONENTS ==================== //
import { LoadingComponent } from "../../../components/loading/loading.component";

@Component({
    selector: "app-my-profile",
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, LoadingComponent],
    templateUrl: "./my-profile.component.html",
    styleUrl: "./my-profile.component.css",
})
export class MyProfileComponent implements OnInit {
    // #region ============================== VARIABLES ============================== //
    // =============== PAGE =============== //
    isLoading = true;
    isEdit = false;

    // =============== CONTROLS =============== //
    profileForm!: FormGroup;
    fields: any[] = [
        {
            key: "employeeNumber",
            label: "Employee Number",
            placeholder: "",
            type: "text",
            required: true,
            class: "col-span-12",
            min: 5,
            max: 50,
        },
        {
            key: "givenName",
            label: "First Name",
            placeholder: "",
            type: "text",
            required: true,
            class: "col-span-12 sm:col-span-4",
            min: 2,
            max: 50,
        },
        {
            key: "middleName",
            label: "Middle Name",
            placeholder: "",
            type: "text",
            required: false,
            class: "col-span-12 sm:col-span-4",
            min: 2,
            max: 20,
        },
        {
            key: "lastName",
            label: "Last Name",
            placeholder: "",
            type: "text",
            required: true,
            class: "col-span-12 sm:col-span-4",
            min: 2,
            max: 50,
        },
    ];
    content: Record<string, any> = {};

    // #endregion ============================== VARIABLES ============================== //
    constructor(
        private formBuilder: FormBuilder,
        private http: HttpClient,
        private authService: AuthService,
        private toastr: ToastrService,
        private pageRefresh: pageRefresher,
        private extract: Extract,
    ) {}

    loadData() {
        const shared = localStorage.getItem("shared");
        const userId = this.extract.getShared(shared);
        const url = `${Environment.apiUrl}Employee/ReadEmployee/${userId[0]}`;
    }
    ngOnInit() {
        const shared = localStorage.getItem("shared");
        const userId = this.extract.getShared(shared);
        const url = `${Environment.apiUrl}Employee/ReadEmployee/${userId[0]}`;

        this.http
            .get(url, { withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
                finalize(() => {
                    this.isLoading = false;
                    this.profileForm = this.formBuilder.group(this.buildFormControls(this.fields));
                }),
            )
            .subscribe({
                next: (res: any) => (this.content = res["content"]),
                error: (err: any) => this.authService.handleError(err),
            });
    }

    // =============== CONTROLS =============== //
    buildFormControls(fields: any[]): { [key: string]: AbstractControl } {
        const controls: { [key: string]: AbstractControl } = fields.reduce(
            (controls, field) => {
                controls[field.key] = new FormControl(
                    {
                        value:
                            field.type === "checkbox"
                                ? Boolean(this.content?.[field.key])
                                : field.type === "file"
                                  ? ""
                                  : (this.content?.[field.key] ?? ""),
                        disabled: field.key === "employeeNumber" || !this.isEdit,
                    },
                    this.getValidators(field),
                );
                return controls;
            },
            {} as { [key: string]: AbstractControl },
        );

        return controls;
    }
    emailDomainValidator(...domains: string[]): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const email = control.value as string;

            if (!email || typeof email !== "string") return null;
            return domains.some((d) => email.endsWith(d)) ? null : { invalidDomain: { value: control.value } };
        };
    }
    getValidators(field: any): ValidatorFn[] | null {
        const validators: ValidatorFn[] = [];

        if (field.required) validators.push(Validators.required);
        if (field.type === "email") validators.push(this.emailDomainValidator("@apphia.com", "@gmail.com"));

        if ((field.type === "text" || field.type === "textarea") && field.min != null)
            validators.push(Validators.minLength(field.min));
        if ((field.type === "text" || field.type === "textarea") && field.max != null)
            validators.push(Validators.maxLength(field.max));
        if ((field.type === "number" || field.type === "date") && field.min != null)
            validators.push(Validators.min(field.max));
        if ((field.type === "number" || field.type === "date") && field.max != null)
            validators.push(Validators.max(field.max));

        return validators.length > 0 ? validators : null;
    }
    getFirstError(field: string): string | null {
        const errors = this.profileForm.get(field)?.errors;
        if (!errors) return null;

        return Object.keys(errors)[0];
    }

    onInput(event: any, field: any) {
        if (field.type === "text") event.target.value = event.target.value.replace(/[^a-zA-Z., ']/g, "");
    }

    // =============== PAGE =============== //
    setEdit(isSave: boolean) {
        this.profileForm.markAllAsTouched();

        if (!this.profileForm.valid && this.isEdit) {
            const firstInvalidControl = document.querySelector(".ng-invalid");

            if (firstInvalidControl) {
                (firstInvalidControl as HTMLElement).scrollIntoView({ behavior: "smooth", block: "start" });
                (firstInvalidControl as HTMLElement).focus();
            }
        } else {
            const shared = localStorage.getItem("shared");
            const userId = this.extract.getShared(shared);

            if (this.isEdit && isSave) {
                let url = `${Environment.apiUrl}Employee/UpdateEmployee/${userId[0]}/${userId[0]}`;
                const formData = this.profileForm.value;

                this.http
                    .post(url, formData, { withCredentials: true })
                    .pipe(
                        map((data) => data),
                        retry(3),
                        catchError((err) => throwError(() => err)),
                    )
                    .subscribe({
                        next: (res) => {
                            this.pageRefresh.refreshCurrentPage();
                            this.toastr.success("Successfully Update");
                        },
                        error: (err) => this.authService.handleError(err),
                    });
            } else {
                let url = `${Environment.apiUrl}Employee/ReadEmployee/${userId[0]}`;
                this.http
                    .get(url, { withCredentials: true })
                    .pipe(
                        map((data) => data),
                        retry(3),
                        catchError((err) => throwError(() => err)),
                        finalize(() => {
                            this.isLoading = false;
                            this.profileForm = this.formBuilder.group(this.buildFormControls(this.fields));
                        }),
                    )
                    .subscribe({
                        next: (res: any) => (this.content = res["content"]),
                        error: (err: any) => this.authService.handleError(err),
                    });
            }
        }

        this.isEdit = isSave;
    }
}
