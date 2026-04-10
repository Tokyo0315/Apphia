import { Component } from "@angular/core";
import { TableComponent } from "../../../../components/table/table.component";

@Component({
    selector: "app-gallery-albums",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./gallery-albums.component.html",
    styleUrl: "./gallery-albums.component.css",
})
export class GalleryAlbumsComponent {
    page: Record<string, any> = { key: "GalleryAlbum", label: "Gallery Albums" };
}
