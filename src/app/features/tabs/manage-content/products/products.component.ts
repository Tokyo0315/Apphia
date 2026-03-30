import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-products",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./products.component.html",
})
export class ProductsComponent {
    page: Record<string, any> = { key: "Product", label: "Products" };
}
