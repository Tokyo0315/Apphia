import { RouterOutlet, RouterLink, Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import { Component, HostListener } from "@angular/core";
import { AngularSvgIconModule } from "angular-svg-icon";

// ==================== COMPONENTS ==================== //
import { LoadingComponent } from "../../components/loading/loading.component";
import { ErrorComponent } from "../../components/error/error.component";

// ==================== INTERFACES ==================== //
import { TabItem } from "../../interfaces/tabs";

// ==================== API-RELATED ==================== //
import { Environment } from "../../../environments/environment";

import { HttpClient } from "@angular/common/http";
import { catchError, finalize, map, retry, throwError } from "rxjs";
import { ToastrService } from "ngx-toastr";

import { AuthService } from "../../services/auth.service";
import { Extract } from "../../utils/pageHelper";
import { PageLoadCount } from "../../utils/pageHelper";

@Component({
    selector: "app-tabs",
    standalone: true,
    imports: [RouterOutlet, RouterLink, CommonModule, AngularSvgIconModule, LoadingComponent, ErrorComponent],
    templateUrl: "./tabs.component.html",
    styleUrl: "./tabs.component.css",
})
export class TabsComponent {
    // #region ============================== VARIABLES ============================== //
    isLoading = true;

    isMobileScreen = window.innerWidth >= 1024;
    isOpen = false;
    activeItem: TabItem = {
        label: "Dashboard",
        icon: "assets/icon_dashboard.svg",
        children: undefined,
        show: true,
    };
    openDropdowns: Set<string> = new Set();

    // =============== ITEMS =============== //
    primaryItems: TabItem[] = [
        {
            label: "User Management",
            icon: "assets/icon_user_management.svg",
            link: undefined,
            children: [
                {
                    label: "Role",
                    icon: "assets/icon_role.svg",
                    link: "user-management/role",
                    show: true,
                },
                {
                    label: "User Account",
                    icon: "assets/icon_user_account.svg",
                    link: "user-management/user-account",
                    show: true,
                },
                {
                    label: "System Security",
                    icon: "assets/icon_setup_security.svg",
                    link: "user-management/system-security",
                    show: true,
                },
            ],
            show: true,
        },
        {
            label: "System Setup",
            icon: "assets/icon_system_setup.svg",
            link: undefined,
            children: [
                {
                    label: "Section Formatting",
                    icon: "assets/icon_section_formatting.svg",
                    link: "system-setup/section-formatting",
                    show: true,
                },
                {
                    label: "Email Recipient",
                    icon: "assets/icon_email_recipient.svg",
                    link: "system-setup/email_recipient",
                    show: true,
                },
                {
                    label: "Workflow Process",
                    icon: "assets/icon_work_flow_process.svg",
                    link: "system-setup/work-flow-process",
                    show: true,
                },
            ],
            show: true,
        },
        {
            label: "Transactions",
            icon: "assets/icon_transactions.svg",
            link: undefined,
            children: [
                {
                    label: "Contact",
                    icon: "assets/icon_contact.svg",
                    link: "transactions/contact",
                    show: true,
                },
            ],
            show: true,
        },
        {
            label: "Manage Content",
            icon: "assets/icon_system_setup.svg",
            link: undefined,
            children: [
                {
                    label: "Products",
                    icon: "assets/icon_transactions.svg",
                    link: "manage-content/products",
                    show: true,
                },
                {
                    label: "Product Categories",
                    icon: "assets/icon_transactions.svg",
                    link: "manage-content/product-categories",
                    show: true,
                },
                {
                    label: "Gallery Albums",
                    icon: "assets/icon_transactions.svg",
                    link: "manage-content/gallery-albums",
                    show: true,
                },
                {
                    label: "Gallery Photos",
                    icon: "assets/icon_transactions.svg",
                    link: "manage-content/gallery-photos",
                    show: true,
                },
            ],
            show: true,
        },
        {
            label: "Reports",
            icon: "assets/icon_reports.svg",
            link: undefined,
            children: [
                {
                    label: "Audit Trail",
                    icon: "assets/icon_audit_trail.svg",
                    link: "reports/audit-trail",
                    show: true,
                },
            ],
            show: true,
        },
    ];
    secondaryItems: TabItem[] = [
        {
            label: "Dashboard",
            icon: "assets/icon_dashboard.svg",
            link: "dashboard",
            children: undefined,
            show: true,
        },
        {
            label: "My Profile",
            icon: "assets/icon_my_profile.svg",
            link: "my-profile",
            children: undefined,
            show: true,
        },
    ];
    // #endregion

    // #region ============================== FUNCTIONS ============================== //
    // =============== SETUP =============== //
    constructor(
        private router: Router,
        private http: HttpClient,
        private authService: AuthService,
        private toastr: ToastrService,
        private count: PageLoadCount,
        private extract: Extract,
    ) {}

    ngOnInit() {
        this.setActiveItemFromUrl();
        this.loadRoles();
    }

    // =============== SETUP =============== //
    setActiveItemFromUrl() {
        var url = this.router.url;
        var childPath = url.split("/tabs/")[1]; // Get the part after ''

        if (childPath) {
            var foundItem = this.secondaryItems.find((item) => item.link === childPath);
            if (childPath.includes("/")) {
                var parentItem = this.primaryItems.find((item) =>
                    item.children?.some((child) => child.link === childPath),
                );

                if (parentItem) foundItem = parentItem.children?.find((child) => child.link === childPath);
            }

            if (foundItem) this.activeItem = foundItem;
        }
    }
    loadRoles() {
        const shared = localStorage.getItem("shared");
        this.extract.setUser(shared);

        const sharedData = this.extract.getShared(this.extract.getUser());
        this.extract.setUserId(sharedData[0]);
        this.extract.setRoles(JSON.parse(sharedData[1]));

        const roleId = this.extract.getRoles();
        const url = Environment.apiUrl + "Role/ReadIndividual/" + roleId;

        this.http
            .get(url, { withCredentials: true })
            .pipe(
                map((data) => data),
                retry(3),
                catchError((err) => throwError(() => err)),
                finalize(() => {
                    this.delay(1000).then(() => {
                        this.isLoading = false;
                    });
                }),
            )
            .subscribe({
                next: (res: any) => {
                    // Setup of controls to whether to show the policy or not
                    this.primaryItems = this.primaryItems.map((parent) => {
                        const children = (parent.children ?? []).map((child) => {
                            const normalizedName = child.label.toLowerCase().replace(/\s+/g, "_");
                            let perm = res.content.policyControls.find((p: any) => p.name === normalizedName);

                            // Special-case mapping for Workflow Process -> workflow policy
                            if (child.label === "Workflow Process") {
                                perm =
                                    res.content.policyControls.find((p: any) => p.name === "workflow") || perm;
                            }

                            const defaultControls = {
                                create: false,
                                read: false,
                                update: false,
                                delete: false,
                                restore: false,
                            };

                            // If no policy is defined:
                            if (!perm) {
                                // For Workflow Process, hide the tab entirely when there's no workflow policy
                                if (child.label === "Workflow Process") {
                                    return {
                                        ...child,
                                        show: false,
                                        controls: defaultControls,
                                    };
                                }

                                // For other modules, keep original visibility but attach empty controls
                                return {
                                    ...child,
                                    controls: defaultControls,
                                };
                            }

                            const controls = perm.controls ?? defaultControls;

                            return {
                                ...child,
                                show:
                                    controls.create ||
                                    controls.read ||
                                    controls.update ||
                                    controls.delete ||
                                    controls.restore,
                                controls,
                            };
                        });

                        return {
                            ...parent,
                            show: children.some((c) => c.show),
                            children,
                        };
                    });

                    // Setup of controls of the current opened policy
                    this.activeItem =
                        this.primaryItems
                            .flatMap((parent: any) => parent.children ?? [])
                            .find((child: any) => {
                                return (
                                    child.label.toLowerCase().replace(/\s+/g, "_") ===
                                    this.activeItem["label"].toLowerCase().replace(/\s+/g, "_")
                                );
                            }) ??
                        this.secondaryItems.find((child: any) => {
                            return (
                                child.label.toLowerCase().replace(/\s+/g, "_") ===
                                this.activeItem["label"].toLowerCase().replace(/\s+/g, "_")
                            );
                        });
                },
                error: (err) => this.authService.handleError(err),
            });
    }

    async delay(ms: number) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    // =============== RESIZE =============== //
    @HostListener("window:resize", ["$event"])
    onResize(event: Event) {
        this.isMobileScreen = (event.target as Window).innerWidth >= 1024;
    }

    // =============== SIDE BAR =============== //
    toggleSidebar() {
        this.isOpen = !this.isOpen;
    }
    toggleDropdown(label: string) {
        if (this.openDropdowns.has(label)) this.openDropdowns.delete(label);
        else this.openDropdowns.add(label);
    }
    isDropdownOpen(label: string): boolean {
        return this.openDropdowns.has(label);
    }

    // ========== ACTIVE ITEM ========== //
    setActiveItem(item: TabItem) {
        this.activeItem = item;
        this.isOpen = false;

        // this.openDropdowns.clear();
    }

    logout() {
        this.authService.logout(this.count);
    }
    // #endregion
}
