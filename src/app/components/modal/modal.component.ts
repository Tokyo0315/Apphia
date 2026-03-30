import { Component, EventEmitter, Input, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { AngularSvgIconModule } from "angular-svg-icon";

@Component({
    selector: "app-modal",
    imports: [CommonModule, AngularSvgIconModule],
    templateUrl: "./modal.component.html",
    styleUrl: "./modal.component.css",
})
export class ModalComponent {
    // #region ============================== VARIABLES ============================== //
    @Input() page!: Record<string, any>;
    @Input() icon: string = "";
    @Input() action: string = "";
    @Input() message: Record<string, any> = {};
    @Output() closeModal = new EventEmitter<any>();

    // #region ============================== FUNCTIONS ============================== //
    close() {
        this.closeModal.emit();
    }
}
