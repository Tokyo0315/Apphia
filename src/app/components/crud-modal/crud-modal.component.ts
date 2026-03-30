import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ToastrService } from "ngx-toastr";
import { Extract } from "../../utils/pageHelper";

import {
    AbstractControl,
    FormArray,
    FormBuilder,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators,
} from "@angular/forms";
import { AngularSvgIconModule } from "angular-svg-icon";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

// ==================== SETTINGS ==================== //
import { SETTINGS } from "./config/settings";

// ==================== API-RELATED ==================== //
import { Environment } from "../../../environments/environment";

import { HttpClient, HttpHeaders } from "@angular/common/http";
import { catchError, finalize, map, retry, throwError } from "rxjs";
import { debounceTime } from "rxjs/operators";
import { AuthService } from "../../services/auth.service";
import { pageRefresher } from "../../utils/pageReferesher";
import { Router } from "@angular/router";

@Component({
    selector: "app-crud-modal",
    imports: [CommonModule, ReactiveFormsModule, AngularSvgIconModule, MatProgressSpinnerModule],
    templateUrl: "./crud-modal.component.html",
    styleUrl: "./crud-modal.component.css",
})
export class CrudModalComponent {
    // #region ============================== VARIABLES ============================== //
    @Input() page!: Record<string, any>;
    @Input() icon: string = "";
    @Input() action: string = "";
    @Input() content: Record<string, any> = {};
    @Input() message: Record<string, any> = {};
    @Output() closeCRUDModal = new EventEmitter<Record<string, any>>();

    // =============== CONTROLS =============== //
    dynamicForm!: FormGroup;
    displayFields: string[] = ["title", "caption", "space"];
    fields: any[] = [];
    details?: any = {};

    thumbnail: File | null = null;
    imagePreview: string | ArrayBuffer | null = null;
    dropdownOpenIndex: number | null = null;
    selectedOptions: { [index: number]: any } = {};
    roleOptions: any[] = [];

    loading: boolean = false;

    // =============== POLICIES =============== //
    policyForm!: FormGroup;
    policyFields: any[] = [];

    // =============== API =============== //
    selectOptions: any[] = [];
    // #endregion ============================== VARIABLES ============================== //

    // #region ============================== FUNCTIONS ============================== //
    constructor(
        private formBuilder: FormBuilder,
        private http: HttpClient,
        private authService: AuthService,
        private pageRefresh: pageRefresher,
        private toastr: ToastrService,
        private extract: Extract,
        private router: Router,
    ) {}
    ngOnInit() {
        if (this.page["key"] === "UserAccount") {
            const url = Environment.apiUrl + this.page["key"] + `/GetAllRole`;
            this.http
                .get(url, { withCredentials: true })
                .pipe(
                    map((data) => data),
                    retry(3),
                    catchError((err) => throwError(() => err)),
                )
                .subscribe({
                    next: (res: any) => {
                        this.roleOptions = res["content"];
                        this.fields = SETTINGS(this.page["label"], this.roleOptions);
                    },
                    error: (err) => this.authService.handleError(err),
                });
        }
        // Load product categories for Products module
        if (this.page["key"] === "Product") {
            const url = Environment.apiUrl + `ProductCategory/GetAll`;
            this.http
                .get(url, { withCredentials: true })
                .pipe(
                    map((data) => data),
                    retry(3),
                    catchError((err) => throwError(() => err)),
                )
                .subscribe({
                    next: (res: any) => {
                        this.selectOptions = (res["content"] || []).map((c: any) => ({ key: c.id, label: c.name }));
                        this.fields = SETTINGS(this.page["label"], this.selectOptions);
                    },
                    error: (err) => this.authService.handleError(err),
                });
        }
        // Load gallery albums for Gallery Photos module
        if (this.page["key"] === "GalleryPhoto") {
            const url = Environment.apiUrl + `GalleryAlbum/GetAll`;
            this.http
                .get(url, { withCredentials: true })
                .pipe(
                    map((data) => data),
                    retry(3),
                    catchError((err) => throwError(() => err)),
                )
                .subscribe({
                    next: (res: any) => {
                        this.selectOptions = (res["content"] || []).map((a: any) => ({ key: a.id, label: a.name }));
                        this.fields = SETTINGS(this.page["label"], this.selectOptions);
                    },
                    error: (err) => this.authService.handleError(err),
                });
        }
        if (!this.action.includes("Create") && !this.action.includes("Delete") && !this.action.includes("Restore")) {
            const url = Environment.apiUrl + this.page["key"] + `/ReadIndividual/` + this.content["id"];
            this.http
                .get(url, { withCredentials: true })
                .pipe(
                    map((data) => data),
                    retry(3),
                    catchError((err) => throwError(() => err)),
                )
                .subscribe({
                    next: (res: any) => {
                        this.content = res["content"];
                        this.ngOnChanges();

                        // Show preview if image exists
                        this.onImagePreview();
                    },
                    error: (err) => this.authService.handleError(err),
                });
        }
    }
    ngOnChanges() {
        if (
            this.action.includes("Create") ||
            this.action.includes("Read") ||
            this.action.includes("Update") ||
            this.action.includes("Switch")
        ) {
            // Form Setup
            if (this.page["label"] === "User Account") this.fields = SETTINGS(this.page["label"], this.roleOptions);
            else if (this.page["label"] === "Products") this.fields = SETTINGS(this.page["label"], this.selectOptions);
            else if (this.page["label"] === "Gallery Photos") this.fields = SETTINGS(this.page["label"], this.selectOptions);
            else this.fields = SETTINGS(this.page["label"], undefined);

            this.dynamicForm = this.formBuilder.group(this.buildFormControls(this.fields));

            // Workflow Process
            if (this.page["label"] === "Workflow Process" && this.action.includes("Create")) {
                const approvers = this.dynamicForm.get("workflowApprovers") as FormArray;
                const approversField = this.fields.find((f: any) => f.key === "workflowApprovers");
                if (approvers && approversField?.item && approvers.length < 1) {
                    for (let i = approvers.length; i < 1; i++)
                        this.onAddArray("workflowApprovers", approversField.item);
                }
            }

            this.watchFieldChanges();

            // Workflow Process approval order validations
            if (this.page["label"] === "Workflow Process") {
                this.watchWorkflowApprovalType();
            }

            // Show preview if image exists
            this.onImagePreview();

            // Policy Setup
            if (this.page["label"] === "Role") {
                this.policyFields = SETTINGS("Role Policy", undefined);
                this.setupPolicies(this.content);
            }
        }
    }
    watchFieldChanges() {
        this.dynamicForm.get("status")?.valueChanges.subscribe((value: string | boolean) => {
            if (value === "true") this.dynamicForm.get("status")?.setValue(true, { emitEvent: false });
            else if (value === "false") this.dynamicForm.get("status")?.setValue(false, { emitEvent: false });
        });

        this.dynamicForm.get("disableTimeOut")?.valueChanges.subscribe((value: string | boolean) => {
            if (value === "true") this.dynamicForm.get("disableTimeOut")?.setValue(true, { emitEvent: false });
            else if (value === "false") this.dynamicForm.get("disableTimeOut")?.setValue(false, { emitEvent: false });
        });

        //  this.dynamicForm.get("lockTimeoutinMinutes")?.valueChanges.subscribe((value: string | number) => {
        //     if (typeof value === "number") this.dynamicForm.get("lockTimeoutinMinutes")?.setValue(true, { emitEvent: false });
        //     else if (typeof value === "string") this.dynamicForm.get("lockTimeoutinMinutes")?.setValue(false, { emitEvent: false });
        // });
    }

    watchWorkflowApprovalType(): void {
        if (this.action.includes("Read")) return; // Skip validation in Read mode

        const approvalTypeControl = this.dynamicForm.get("approvalType");
        const approversArray = this.dynamicForm.get("workflowApprovers") as FormArray;

        if (!approvalTypeControl || !approversArray) return;

        // Initial setup
        this.applyApprovalTypeRules(approvalTypeControl.value, approversArray);

        // Watch for changes
        approvalTypeControl.valueChanges.subscribe((approvalType: string) => {
            this.applyApprovalTypeRules(approvalType, approversArray);
        });

        // Watch for approver additions/removals to re-validate (debounced to avoid loops/crash)
        approversArray.valueChanges.pipe(debounceTime(150)).subscribe(() => {
            if (approvalTypeControl.value === "Serial") {
                this.validateSerialApprovalOrders(approversArray);
            }
        });
    }

    applyApprovalTypeRules(approvalType: string, approversArray: FormArray): void {
        approversArray.controls.forEach((approverGroup: AbstractControl, index: number) => {
            const approvalOrderControl = approverGroup.get("approvalOrder");
            if (!approvalOrderControl) return;

            if (approvalType === "Parallel") {
                // Set to 1 and disable (read-only)
                approvalOrderControl.setValue(1, { emitEvent: false });
                if (!this.action.includes("Read")) {
                    approvalOrderControl.disable({ emitEvent: false });
                }
                approvalOrderControl.clearValidators();
                approvalOrderControl.setValidators([Validators.required, Validators.min(1), Validators.max(1)]);
            } else if (approvalType === "Serial") {
                // Enable and add duplicate validator
                approvalOrderControl.enable({ emitEvent: false });
                // When switching to Serial, assign unique default order (1, 2, 3...) to avoid duplicate errors
                approvalOrderControl.setValue(index + 1, { emitEvent: false });
                approvalOrderControl.clearValidators();
                const approversField = this.fields.find((f: any) => f.key === "workflowApprovers");
                const approvalOrderField = approversField?.item?.find((item: any) => item.key === "approvalOrder");
                const baseValidators = this.getValidators(approvalOrderField) || [];
                approvalOrderControl.setValidators([
                    ...baseValidators,
                    this.duplicateApprovalOrderValidator(approversArray, index),
                ]);
            } else {
                // Custom: enable with base validators only
                approvalOrderControl.enable({ emitEvent: false });
                approvalOrderControl.clearValidators();
                const approversField = this.fields.find((f: any) => f.key === "workflowApprovers");
                const approvalOrderField = approversField?.item?.find((item: any) => item.key === "approvalOrder");
                const baseValidators = this.getValidators(approvalOrderField) || [];
                approvalOrderControl.setValidators(baseValidators);
            }

            approvalOrderControl.updateValueAndValidity({ emitEvent: false });
        });
    }

    validateSerialApprovalOrders(approversArray: FormArray): void {
        approversArray.controls.forEach((approverGroup: AbstractControl) => {
            const approvalOrderControl = approverGroup.get("approvalOrder");
            if (approvalOrderControl) {
                // emitEvent: false to avoid triggering valueChanges and causing a validation loop/crash
                approvalOrderControl.updateValueAndValidity({ emitEvent: false });
            }
        });
    }

    // ========== ⚙️ FORM HANDLERS ⚙️ ========== //
    onImageSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];

        const reader = new FileReader();
        reader.onload = () => {
            this.imagePreview = reader.result;
        };

        if (file) this.thumbnail = file;

        if (file) reader.readAsDataURL(file);
        else if (this.thumbnail) reader.readAsDataURL(this.thumbnail);
        else this.imagePreview = null;
    }
    onImagePreview(): void {
        if (this.thumbnail) {
            const reader = new FileReader();
            reader.onload = () => {
                this.imagePreview = reader.result;
            };
            reader.readAsDataURL(this.thumbnail);
        } else {
            // Determine image field and path based on module
            const imageFieldMap: Record<string, { field: string; path: string }> = {
                Product: { field: "image", path: "contents/images/products/" },
                GalleryAlbum: { field: "thumbnail", path: "contents/images/gallery/" },
                GalleryPhoto: { field: "image", path: "contents/images/gallery/" },
            };
            const mapping = imageFieldMap[this.page["key"]];
            if (mapping && this.content?.[mapping.field]) {
                this.imagePreview = `${Environment.assetsUrl}${mapping.path}${this.content[mapping.field]}`;
            } else {
                this.imagePreview = null;
            }
        }
    }
    onInput(event: any, field: any, arrayPath?: string, arrayIndex?: number) {
        let filteredValue = event.target.value;
        const originalValue = event.target.value;

        if (field.secret === "small-text") filteredValue = filteredValue.replace(/[^a-zA-Z0-9-]/g, "");
        else if (field.secret === "long-text") filteredValue = filteredValue.replace(/[^a-zA-Z0-9@._+-] /g, "");
        else if (field.type === "email") filteredValue = filteredValue.replace(/[^a-zA-Z0-9@._+-]/g, "");
        else if (field.type === "number" || field.secret === "number")
            filteredValue = filteredValue.replace(/[^0-9]/g, "");
        // Note: approverName - allow all input, validation will catch invalid characters
        // else if (field.key === "approverName")
        //     filteredValue = filteredValue.replace(/[^a-zA-Z\s.\-']/g, "");
        // else if (field.type === "text") filteredValue = filteredValue.replace(/[^a-zA-Z., ']/g, "");

        // For approverName, use original value so validation can catch invalid characters
        const valueToSet = field.key === "approverName" ? originalValue : filteredValue;

        // Update the input value (only filter non-approverName fields)
        if (field.key !== "approverName") {
            event.target.value = filteredValue;
        }

        // Update form control - handle both top-level and array fields
        let control: AbstractControl | null = null;
        if (arrayPath && arrayIndex !== undefined) {
            // For array items
            const arrayControl = this.dynamicForm.get(arrayPath) as FormArray;
            if (arrayControl && arrayControl.at(arrayIndex)) {
                control = arrayControl.at(arrayIndex).get(field.key);
            }
        } else {
            // For top-level fields
            control = this.dynamicForm.get(field.key);
        }

        if (control) {
            control.setValue(valueToSet, { emitEvent: true });
            control.markAsTouched();
            // Trigger validation
            control.updateValueAndValidity({ emitEvent: false });
        }
    }

    // ========== 🧮 FORM ARRAY HANDLERS 🧮 ========== //
    onAddArray(key: string, item: any[]): void {
        const control = this.dynamicForm.get(key) as FormArray;

        // Max 10 Approvers
        if (this.page["label"] === "Workflow Process" && key === "workflowApprovers" && control.length >= 10) {
            return;
        }

        const group = this.formBuilder.group(this.buildFormControls(item));

        control.push(group);

        // Apply workflow approval type rules if this is workflowApprovers array
        if (
            key === "workflowApprovers" &&
            this.page["label"] === "Workflow Process" &&
            !this.action.includes("Read")
        ) {
            const approvalTypeControl = this.dynamicForm.get("approvalType");
            if (approvalTypeControl) {
                const approvalType = approvalTypeControl.value;
                const newIndex = control.length - 1;
                const approvalOrderControl = group.get("approvalOrder");

                if (approvalOrderControl) {
                    if (approvalType === "Parallel") {
                        approvalOrderControl.setValue(1, { emitEvent: false });
                        approvalOrderControl.disable({ emitEvent: false });
                        approvalOrderControl.clearValidators();
                        approvalOrderControl.setValidators([Validators.required, Validators.min(1), Validators.max(1)]);
                    } else if (approvalType === "Serial") {
                        approvalOrderControl.enable({ emitEvent: false });
                        approvalOrderControl.clearValidators();
                        const approversField = this.fields.find((f: any) => f.key === "workflowApprovers");
                        const approvalOrderField = approversField?.item?.find(
                            (item: any) => item.key === "approvalOrder",
                        );
                        const baseValidators = this.getValidators(approvalOrderField) || [];
                        approvalOrderControl.setValidators([
                            ...baseValidators,
                            this.duplicateApprovalOrderValidator(control, newIndex),
                        ]);
                    } else {
                        // Custom: enable with base validators
                        approvalOrderControl.enable({ emitEvent: false });
                        approvalOrderControl.clearValidators();
                        const approversField = this.fields.find((f: any) => f.key === "workflowApprovers");
                        const approvalOrderField = approversField?.item?.find(
                            (item: any) => item.key === "approvalOrder",
                        );
                        const baseValidators = this.getValidators(approvalOrderField) || [];
                        approvalOrderControl.setValidators(baseValidators);
                    }
                    approvalOrderControl.updateValueAndValidity({ emitEvent: false });
                }
            }
        }
    }
    onRemoveArray(key: string, index: number): void {
        const control = this.dynamicForm.get(key) as FormArray;

        // Enforce minimum of 1 workflow approver
        if (this.page["label"] === "Workflow Process" && key === "workflowApprovers" && control.length <= 1) {
            return;
        }

        if (control.length > 0) control.removeAt(index);
    }

    getFormArray(key: string): FormArray {
        return this.dynamicForm.get(key) as FormArray;
    }
    getFormArrayLength(key: string): number {
        return (this.dynamicForm.get(key) as FormArray).length;
    }
    formatKey(key: string): string {
        return key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
    }

    // =============== CONTROLS =============== //
    buildFormControls(fields: any[]): { [key: string]: AbstractControl } {
        const controls: { [key: string]: AbstractControl } = fields.reduce(
            (controls, field) => {
                // If this entry is another array (nested fields) -> recursion
                if (field.array) {
                    const arrayData: any[] = this.content?.[field.key] || [];
                    let initialControls: AbstractControl[];

                    // Check if there is existing data for this FormArray
                    if (arrayData.length > 0) {
                        const originalContent = this.content;

                        initialControls = arrayData.map((item) => {
                            this.content = item;
                            const group = this.formBuilder.group(this.buildFormControls(field.item));
                            this.content = originalContent;

                            return group;
                        });
                    } else initialControls = [];

                    // Assign the array of 1 or more FormGroups to the FormArray
                    controls[field.key] = this.formBuilder.array(initialControls);
                    return controls;
                }

                // Skip non-input fields
                if (this.displayFields.includes(field.type)) return controls;

                // Create FormControl on field type and validations
                controls[field.key] = new FormControl(
                    {
                        value:
                            field.type === "checkbox"
                                ? Boolean(this.content?.[field.key])
                                : field.type === "file"
                                  ? ""
                                  : (this.content?.[field.key] ?? ""),
                        disabled: this.action.includes("Read"),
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
    duplicateApprovalOrderValidator(approversArray: FormArray, currentIndex: number): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const raw = control.value;
            if (raw === null || raw === undefined || raw === "") return null;

            const currentValue = Number(raw);
            if (Number.isNaN(currentValue)) return null;

            const approvers = approversArray?.controls ?? [];
            try {
                for (let i = 0; i < approvers.length; i++) {
                    if (i === currentIndex) continue;
                    const otherControl = approvers[i].get("approvalOrder");
                    if (!otherControl) continue;
                    const otherOrder = otherControl.value;
                    const otherNum = Number(otherOrder);
                    if (!Number.isNaN(otherNum) && otherNum === currentValue) {
                        return { duplicateOrder: { value: control.value } };
                    }
                }
            } catch {
                return null;
            }
            return null;
        };
    }
    getValidators(field: any): ValidatorFn[] | null {
        const validators: ValidatorFn[] = [];

        if (field.required) validators.push(Validators.required);
        if (field.type === "email") validators.push(this.emailDomainValidator("@apphia.com", "@gmail.com"));

        // Email validator for workflow process approver email addresses
        if (field.key === "emailAddress" && this.page["label"] === "Workflow Process") {
            validators.push(Validators.email);
            validators.push(this.emailDomainValidator("@apphia.com", "@gmail.com"));
        }

        if ((field.type === "text" || field.type === "textarea") && field.min != null)
            validators.push(Validators.minLength(field.min));
        if ((field.type === "text" || field.type === "textarea") && field.max != null)
            validators.push(Validators.maxLength(field.max));
        if ((field.type === "number" || field.type === "date") && field.min != null)
            validators.push(Validators.min(field.min));
        if ((field.type === "number" || field.type === "date") && field.max != null)
            validators.push(Validators.max(field.max));
        if (field.type === "text" && field.key !== "emailAddress") {
            // Approver name: letters only (including spaces and common name characters)
            if (field.key === "approverName") {
                // Pattern: only letters, spaces, periods, hyphens, and apostrophes
                validators.push(Validators.pattern(/^[a-zA-Z\s.\-']+$/));
            } else {
                validators.push(Validators.pattern("^[a-zA-Z0-9\- .]+$"));
            }
        }

        return validators.length > 0 ? validators : null; // Return validators if any exist
    }
    getFirstError(field: string): string | null {
        const errors = this.dynamicForm.get(field)?.errors;
        if (!errors) return null;

        return Object.keys(errors)[0];
    }

    // =============== POLICY =============== //
    setupPolicies(details: any): void {
        this.dynamicForm.addControl(
            "policyControls",
            this.formBuilder.array(
                this.policyFields.map((policy, index) => {
                    return this.createPolicyGroup(policy, index);
                }),
            ),
        );

        const policyControlsArray = this.dynamicForm.get("policyControls") as FormArray;
        policyControlsArray.controls.forEach((policyControl: AbstractControl, index: number) => {
            const policyGroup = policyControl as FormGroup;
            const controlsArray = policyGroup.get("controls") as FormArray;
            const policyKey = this.policyFields[index].key;
            const existingPolicy = details?.[policyKey];

            if (existingPolicy) {
                controlsArray.controls.forEach((controlGroup: AbstractControl) => {
                    const controlFormGroup = controlGroup as FormGroup;
                    Object.keys(controlFormGroup.controls).forEach((controlKey) => {
                        const formControl = controlFormGroup.get(controlKey);
                        if (formControl && existingPolicy.hasOwnProperty(controlKey)) {
                            formControl.setValue(existingPolicy[controlKey]);
                        }
                    });
                });
            }
        });

        if (this.action.includes("Read")) {
            policyControlsArray.disable();
        }
    }
    createPolicyGroup(policy: { key: string; controls: { key: string; label: string }[] }, index: number): FormGroup {
        const matched = this.content?.["policyControls"]?.find((p: any) => p.name === policy.key);
        return this.formBuilder.group({
            id: new FormControl({
                value: matched?.id ?? null,
                disabled: this.action.includes("Read"),
            }),
            name: policy.key,
            controls: this.formBuilder.group(
                Object.fromEntries(
                    policy.controls.map((cmd: any) => [
                        cmd.key,
                        new FormControl({
                            value: this.content?.["policyControls"]?.[index]?.["controls"][cmd.key],
                            disabled: this.action.includes("Read"),
                        }),
                    ]),
                ),
            ),
        });
    }

    toggleAllSelectedByPolicy(currentPolicy: number) {
        const policyControlsGroup = (this.dynamicForm.get("policyControls") as FormArray).at(
            currentPolicy,
        ) as FormGroup;
        const controlsGroup = policyControlsGroup.get("controls") as FormGroup;

        const controlKeys = Object.keys(controlsGroup.controls);
        const allChecked = controlKeys.every((key) => controlsGroup.get(key)?.value === true);

        controlKeys.forEach((key) => {
            controlsGroup.get(key)?.setValue(!allChecked);
        });
    }
    toggleAllSelected() {
        const policyControlsArray = this.dynamicForm.get("policyControls") as FormArray;
        let allChecked = true;

        policyControlsArray.controls.forEach((policyGroup: AbstractControl) => {
            const controlsGroup = policyGroup.get("controls") as FormGroup;

            Object.keys(controlsGroup.controls).forEach((key) => {
                if (!controlsGroup.get(key)?.value) {
                    allChecked = false;
                }
            });
        });

        policyControlsArray.controls.forEach((policyGroup: AbstractControl) => {
            const controlsGroup = policyGroup.get("controls") as FormGroup;

            Object.keys(controlsGroup.controls).forEach((key) => {
                controlsGroup.get(key)?.setValue(!allChecked);
            });
        });
    }

    // =============== MODAL =============== //
    close() {
        this.closeCRUDModal.emit({});
    }
    send(form: FormGroup) {
        if (this.loading === true) return;
        document.body.style.cursor = "wait";

        this.loading = true;
        if (this.action != "Delete" && this.action != "Restore") {
            form.markAllAsTouched();

            let dataToEmit = form.value;

            // Ensure workflow approvers for Parallel approval type always have approvalOrder = 1
            if (
                this.page["label"] === "Workflow Process" &&
                dataToEmit?.approvalType === "Parallel" &&
                Array.isArray(dataToEmit.workflowApprovers)
            ) {
                dataToEmit.workflowApprovers = dataToEmit.workflowApprovers.map((approver: any) => ({
                    ...approver,
                    approvalOrder: approver?.approvalOrder ?? 1,
                }));
            }

            if (this.action === "Create") {
                const { id, ...dataWithoutId } = form.value;
                dataToEmit = dataWithoutId;

                if (Array.isArray(dataToEmit.policyControls)) {
                    dataToEmit.policyControls = dataToEmit.policyControls.map((control: any) => {
                        const { id, ...rest } = control;
                        return rest;
                    });
                }
            }
            // this.closeCRUDModal.emit(dataToEmit);

            if (!form.valid) {
                const firstInvalidControl = document.querySelector(".ng-invalid");

                if (firstInvalidControl) {
                    (firstInvalidControl as HTMLElement).scrollIntoView({ behavior: "smooth", block: "start" });
                    (firstInvalidControl as HTMLElement).focus();
                }

                document.body.style.cursor = "default";
                this.loading = false;
            } else {
                const shared = localStorage.getItem("shared");
                try {
                    this.extract.getShared(shared);
                } catch (error) {
                    this.router.navigateByUrl("/login");
                    window.location.reload();
                }
                const userId = this.extract.getShared(shared);
                let url = `${Environment.apiUrl}${this.page["key"]}`;

                switch (this.action) {
                    case "Create":
                        url += this.thumbnail
                            ? `/CreateWithThumbnail/${userId[0]}` // FormData endpoint
                            : `/Create/${userId[0]}`; // JSON endpoint
                        break;
                    case "Update":
                        url += this.thumbnail
                            ? `/UpdateWithThumbnail/${this.content["id"]}/${userId[0]}` // FormData endpoint
                            : `/Update/${this.content["id"]}/${userId[0]}`; // JSON endpoint
                        break;
                    default:
                        url += `/${this.action}/${this.content["id"]}/${userId[0]}`;
                        break;
                }

                let body: any;
                let options: any = { withCredentials: true };

                // If thumbnail exists, send multipart/form-data
                if (this.thumbnail) {
                    const formData = new FormData();
                    formData.append("thumbnail", this.thumbnail);

                    Object.keys(dataToEmit).forEach((key) => {
                        // Convert objects/arrays to JSON string for FormData
                        if (typeof dataToEmit[key] === "object") formData.append(key, JSON.stringify(dataToEmit[key]));
                        else formData.append(key, dataToEmit[key] ?? "");
                    });

                    body = formData;
                } else {
                    // Otherwise send JSON
                    body = dataToEmit;
                    options.headers = new HttpHeaders({ "Content-Type": "application/json" });
                }

                this.http
                    .post(url, body, options)
                    .pipe(
                        map((data) => data),
                        retry(3),
                        catchError((err) => throwError(() => err)),
                        finalize(() => {
                            document.body.style.cursor = "default";
                            setTimeout(() => {
                                this.loading = false;
                            }, 1000);
                        }),
                    )
                    .subscribe({
                        next: (res) => {
                            this.toastr.success("Successfully " + this.action);

                            setTimeout(() => {
                                if (this.page["label"] === "Role") this.pageRefresh.refreshWholePage();
                                else this.pageRefresh.refreshCurrentPage();
                            }, 1000);
                        },
                        error: (err) => this.authService.handleError(err),
                    });
            }
        } else {
            const shared = localStorage.getItem("shared");
            try {
                this.extract.getShared(shared);
            } catch (error) {
                this.router.navigateByUrl("/login");
                window.location.reload();
            }
            const userId = this.extract.getShared(shared);
            let url = `${Environment.apiUrl}${this.page["key"]}/${this.action}/${this.content["id"]}/${userId[0]}`;

            this.http
                .post(url, {}, { withCredentials: true })
                .pipe(
                    map((data) => data),
                    retry(3),
                    catchError((err) => throwError(() => err)),
                    finalize(() => {
                        document.body.style.cursor = "default";
                        setTimeout(() => {
                            this.loading = false;
                        }, 1000);
                    }),
                )
                .subscribe({
                    next: (res) => {
                        this.toastr.success("Successfully " + this.action);

                        setTimeout(() => {
                            this.pageRefresh.refreshCurrentPage();
                        }, 1000);
                    },
                    error: (err) => this.authService.handleError(err),
                });
        }
    }
    // #endregion ============================== FUNCTIONS ============================== //
}
