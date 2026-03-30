import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-contact",
    imports: [TableComponent],
    templateUrl: "./contact.component.html",
    styleUrl: "./contact.component.css",
})
export class ContactComponent {
    page: Record<string, any> = { key: "Contact", label: "Contact", hideCreate: true };
}
