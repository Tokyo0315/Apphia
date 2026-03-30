import { Routes } from "@angular/router";
import { LoginGuard, TabsGuard, ChangePassGuard } from "./guards/parent-auth.guard";

// =============== AUTH =============== //
import { LoginComponent } from "./features/auth/login/login.component";
import { ForgotPasswordComponent } from "./features/auth/forgot-password/forgot-password.component";
import { ChangePasswordComponent } from "./features/auth/change-password/change-password.component";
import { TabsComponent } from "./features/tabs/tabs.component";

// =============== PRIMARY TABS =============== //

// ========== USER MANAGEMENT ========== //
import { RoleComponent } from "./features/tabs/user-management/role/role.component";
import { UserAccountComponent } from "./features/tabs/user-management/user-account/user-account.component";
import { SetupSecurityComponent } from "./features/tabs/user-management/setup-security/setup-security.component";

// ========== SYSTEM SETUP ========== //
import { SectionFormattingComponent } from "./features/tabs/system-setup/section-formatting/section-formatting.component";
import { GrapesJSComponent } from "./features/grapesjs/grapesjs.component";
import { EmailRecipientComponent } from "./features/tabs/system-setup/email-recipient/email-recipient.component";
import { WorkFlowProcessComponent } from "./features/tabs/system-setup/work-flow-process/work-flow-process.component";

// ========== MANAGE CONTENT ========== //
import { ProductsComponent } from "./features/tabs/manage-content/products/products.component";
import { ProductCategoriesComponent } from "./features/tabs/manage-content/product-categories/product-categories.component";
import { GalleryAlbumsComponent } from "./features/tabs/manage-content/gallery-albums/gallery-albums.component";
import { GalleryPhotosComponent } from "./features/tabs/manage-content/gallery-photos/gallery-photos.component";


// =============== SECONDARY TABS =============== //
import { DashboardComponent } from "./features/tabs/dashboard/dashboard.component";
import { MyProfileComponent } from "./features/tabs/my-profile/my-profile.component";

// =============== Page Resolver =============== //
// import { EmployeeDataResolver } from "./resolver/Employee-data.resolver";
import { ContactComponent } from "./features/tabs/transactions/contact/contact.component";
import { AuditTrailComponent } from "./features/tabs/reports/audit-trail/audit-trail.component";

export const routes: Routes = [
    { path: "", redirectTo: "login", pathMatch: "full" },

    // ========== AUTH PATHS ========== //
    { path: "login", component: LoginComponent, canActivate: [LoginGuard] },
    { path: "forgot-password", component: ForgotPasswordComponent, canActivate: [LoginGuard] },
    { path: "change-password/:userId/:token", component: ChangePasswordComponent, canActivate: [ChangePassGuard] },
    {
        path: "tabs",
        component: TabsComponent,
        canActivateChild: [TabsGuard],
        children: [
            { path: "", redirectTo: "dashboard", pathMatch: "full" },

            // =============== PRIMARY TABS =============== //

            // ========== USER MANAGEMENT ========== //
            { path: "user-management/role", component: RoleComponent },
            { path: "user-management/user-account", component: UserAccountComponent },
            { path: "user-management/system-security", component: SetupSecurityComponent },

            // ========== SYSTEM SETUP ========== //
            { path: "system-setup/section-formatting", component: SectionFormattingComponent },
            { path: "system-setup/email_recipient", component: EmailRecipientComponent },
            { path: "system-setup/work-flow-process", component: WorkFlowProcessComponent },

            // ========== TRANSACTIONS ========== //
            { path: "transactions/contact", component: ContactComponent },

            // ========== MANAGE CONTENT ========== //
            { path: "manage-content/products", component: ProductsComponent },
            { path: "manage-content/product-categories", component: ProductCategoriesComponent },
            { path: "manage-content/gallery-albums", component: GalleryAlbumsComponent },
            { path: "manage-content/gallery-photos", component: GalleryPhotosComponent },

            // ========== REPORTS ========== //
            { path: "reports/audit-trail", component: AuditTrailComponent },

            // =============== SECONDARY TABS =============== //
            { path: "dashboard", component: DashboardComponent },
            { path: "my-profile", component: MyProfileComponent },
            // { path: "my-profile", component: MyProfileComponent, resolve: { employeeData: EmployeeDataResolver } },

            { path: "**", redirectTo: "dashboard", pathMatch: "full" },
        ],
    },
    { path: "grapesjs/:PageId", component: GrapesJSComponent, canActivate: [TabsGuard] },

    { path: "**", redirectTo: "login", pathMatch: "full" },
];
