import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-gallery-photos",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./gallery-photos.component.html",
    styleUrl: "./gallery-photos.component.css",
})
export class GalleryPhotosComponent {
    page: Record<string, any> = { key: "GalleryPhoto", label: "Gallery" };
}
