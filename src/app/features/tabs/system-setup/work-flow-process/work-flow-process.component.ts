import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-work-flow-process",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./work-flow-process.component.html",
    styleUrl: "./work-flow-process.component.css",
})
export class WorkFlowProcessComponent {
    // Front-end configuration for Workflow Process table
    page: Record<string, any> = { key: "WorkFlow", label: "Workflow Process" };
}
