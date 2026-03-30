import { Component } from "@angular/core";

// ==================== COMPONENTS ==================== //
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-email-recipient",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./email-recipient.component.html",
    styleUrl: "./email-recipient.component.css",
})
export class EmailRecipientComponent {
    page: Record<string, any> = { key: "EmailRecipient", label: "Email Recipient" };
}
