import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-setup-security",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./setup-security.component.html",
    styleUrl: "./setup-security.component.css",
})
export class SetupSecurityComponent {
    page: Record<string, any> = { key: "SetupSecurity", label: "System Security" };
}
