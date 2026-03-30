import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-role",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./role.component.html",
    styleUrl: "./role.component.css",
})
export class RoleComponent {
    page: Record<string, any> = { key: "Role", label: "Role", group: "User-Management" };
}
