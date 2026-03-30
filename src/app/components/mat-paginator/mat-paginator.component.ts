import { AfterViewInit, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import { MatTableDataSource } from "@angular/material/table";

@Component({
    selector: "app-mat-paginator",
    imports: [MatPaginatorModule],
    templateUrl: "./mat-paginator.component.html",
    styleUrl: "./mat-paginator.component.css",
})
export class MatPaginatorComponent implements AfterViewInit {
    @Input() length = 0; // total number of items
    @Input() pageSize = 10; // current page size
    @Input() pageSizeOptions = [5, 10, 25, 50, 100];      
    @Input() dataSource!: MatTableDataSource<any>;
    @Output() pageChange = new EventEmitter<any>();
    @ViewChild(MatPaginator) paginator!: MatPaginator;

    ngAfterViewInit(): void {
        if (this.dataSource) {
            this.dataSource.paginator = this.paginator;
        }
    }
}
