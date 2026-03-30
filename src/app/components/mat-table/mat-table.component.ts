import { Component, Input, OnChanges, SimpleChanges, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatTableModule, MatTableDataSource } from "@angular/material/table";

@Component({
    selector: "app-mat-table",
    standalone: true,
    imports: [CommonModule, MatTableModule],
    templateUrl: "./mat-table.component.html",
})
export class MatTableComponent<T> implements OnInit, OnChanges {
    @Input() displayedColumns: string[] = [];
    @Input() columnLabels: Record<string, string> = {};
    @Input() data: T[] = [];
    @Input() headerClass = "";

    dataSource!: MatTableDataSource<T>;

    ngOnInit() {
        this.dataSource = new MatTableDataSource<T>(this.data);
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes["data"] && this.dataSource) {
            this.dataSource.data = this.data;
        }
    }
}
