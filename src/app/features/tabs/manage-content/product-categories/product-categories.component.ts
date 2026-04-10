import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-product-categories",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./product-categories.component.html",
    styleUrl: "./product-categories.component.css",
})
export class ProductCategoriesComponent {
    page: Record<string, any> = { key: "ProductCategory", label: "Product Category" };
}
