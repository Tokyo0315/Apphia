import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-user-account",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./user-account.component.html",
    styleUrl: "./user-account.component.css",
})
export class UserAccountComponent {
    page: Record<string, any> = { key: "UserAccount", label: "User Account", group: "User-Management" };
}
