import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-section-formatting",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./section-formatting.component.html",
    styleUrl: "./section-formatting.component.css",
})
export class SectionFormattingComponent {
    page: Record<string, any> = { key: "SectionFormatting", label: "Section Formatting" };
}
