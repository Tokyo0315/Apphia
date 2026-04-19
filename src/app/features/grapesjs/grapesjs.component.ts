import { Component, HostListener, ViewEncapsulation } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";

import { AngularSvgIconModule } from "angular-svg-icon";

// ~~~~~~~~~~~~~~~~~~~~ COMPONENTS ~~~~~~~~~~~~~~~~~~~~ //
import { LoadingComponent } from "../../components/loading/loading.component";
import { CrudModalComponent } from "../../components/crud-modal/crud-modal.component";
import { ModalComponent } from "../../components/modal/modal.component";

// ==================== API-RELATED ==================== //
import { Environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";

import { AuthService } from "../../services/auth.service";

// ~~~~~~~~~~~~~~~~~~~~ GRAPESJS ~~~~~~~~~~~~~~~~~~~~ //
import "grapesjs/dist/css/grapes.min.css";
import "grapick/dist/grapick.min.css";
import grapesjs, { Editor } from "grapesjs";
import { storageManager } from "./grapesjs.utils";

// ~~~~~~~~~~~~~~~~~~~~ GRAPESJS PLUGINS ~~~~~~~~~~~~~~~~~~~~ //
import TuiImageEditor from "grapesjs-tui-image-editor";
import StyleBg from "grapesjs-style-bg";
import StyleFilter from "grapesjs-style-filter";
import PresetWebpage from "grapesjs-preset-webpage";
import ModalButton from "./plugins/modal-button";
import Sliders from "./plugins/slider";
import ProductCarousel from "./plugins/product-carousel";
import GalleryModal from "./plugins/gallery-modal";
import BlocksBasic from "grapesjs-blocks-basic";
import Forms from "grapesjs-plugin-forms";

import { Extract } from "../../utils/pageHelper";

@Component({
    selector: "app-grapesjs",
    imports: [CommonModule, AngularSvgIconModule, LoadingComponent, CrudModalComponent, ModalComponent],
    templateUrl: "./grapesjs.component.html",
    styleUrl: "./grapesjs.component.css",
    encapsulation: ViewEncapsulation.None,
})
export class GrapesJSComponent {
    // #region ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ VARIABLES ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ //
    // ~~~~~~~~~~~~~~~ GRAPESJS ~~~~~~~~~~~~~~~ //
    private editor!: Editor;
    state: { isLoading: boolean } = { isLoading: true };
    isNotExisting: boolean = false;
    grapesjs: any;

    // ~~~~~~~~~~~~~~~ MODAL ~~~~~~~~~~~~~~~ //
    openCRUDModal = false;
    openModal = false;
    page!: Record<string, any>;
    icon: string = "";
    action: string = "";
    content: object = {};
    message: object = {};
    // #endregion ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ VARIABLES ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ //

    // #region ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ FUNCTIONS ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ //
    // ~~~~~~~~~~~~~~~ SETUP ~~~~~~~~~~~~~~~ //
    constructor(
        private route: ActivatedRoute,
        private http: HttpClient,
        private authService: AuthService,
        private extract: Extract,
    ) {}
    async ngOnInit() {
        const pageId = this.route.snapshot.paramMap.get("PageId");
        const shared = localStorage.getItem("shared");
        const user = this.extract.getShared(shared);
        const userId = user[0];

        const CustomTuiImageEditor = (editor: any, opts: any = {}) => {
            opts.onApply = async (imageEditor: any, imageModel: any) => {
                const imageSrc = imageModel?.get?.("src");
                const fileName = imageSrc.split("/").pop();
                const ext = fileName.split(".").pop();
                const baseName = fileName.replace(/\.[^/.]+$/, "");

                // Add current date and time (e.g., 2025-11-12_13-25-40)
                const timestamp = new Date().toISOString().replace(/[:.]/g, "-").replace("T", "_").split("Z")[0];
                const newFileName = `${baseName}_${timestamp}.${ext}`;

                // Get edited image as Blob or DataURL
                const dataUrl = imageEditor.toDataURL();
                const blob = await (await fetch(dataUrl)).blob();

                const formData = new FormData();
                formData.append("file", blob, newFileName);

                // Upload to your API
                const response = await fetch(`${Environment.apiUrl}Upload/Create`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        Accept: "application/json",
                    },
                    body: formData,
                });

                if (!response.ok) {
                    alert("Failed to save edited image");
                    return;
                }

                const result = await response.json();
                const baseUrl = Environment.apiUrl.replace('/api/', '');
                const src = `${baseUrl}${result.content}`;

                // Add uploaded image to Asset Manager or update target
                this.editor.AssetManager.add({ src });
                imageModel.set("src", `${src}?v=${Date.now()}`);

                this.editor.Commands.stop("tui-image-editor");
                this.editor.Modal.close();
            };

            // Call original plugin using modified opts
            return TuiImageEditor(editor, opts);
        };

        await this.pageExists(pageId);
        if (this.grapesjs["success"] && pageId && userId) {
            this.editor = grapesjs.init({
                height: "100%",
                width: "100%",
                container: "#gjs",
                fromElement: true,
                showOffsets: true,
                plugins: [
                    CustomTuiImageEditor,
                    StyleBg,
                    StyleFilter,
                    ModalButton,
                    Sliders,
                    (e: any) => ProductCarousel(e, { apiUrl: Environment.apiUrl }),
                    GalleryModal,
                    BlocksBasic,
                    PresetWebpage,
                    Forms,
                ],
                canvas: {
                    styles: [
                        "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css",
                        "https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap",
                        "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
                        "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap",
                        "https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap",
                    ],
                    scripts: ["https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"],
                },
                storageManager: storageManager(pageId, userId, this.state),
                assetManager: {
                    embedAsBase64: false,
                    upload: `${Environment.apiUrl}Upload/Create`,
                    uploadName: "files",
                    customFetch: async (url: string, options: Record<string, any>): Promise<void> => {
                        const files = options["body"] as File[];
                        const formData = new FormData();

                        files.forEach((file: File) => {
                            formData.append("file", file);
                        });

                        const response = await fetch(url, {
                            method: "POST",
                            credentials: "include",
                            headers: {
                                Accept: "application/json",
                            },
                            body: formData,
                        });

                        if (!response.ok) {
                            alert("Upload failed. Please try again.");
                            return;
                        }

                        const result = await response.json();
                        const baseUrl = Environment.apiUrl.replace('/api/', '');
                        this.editor.AssetManager.add({ src: `${baseUrl}${result.content}` });
                        alert("Image uploaded successfully!");
                    },
                },
            });

            // Events
            this.editor.on("load", () => {
                this.readAssets();

                // ImageStyle //
                const sm = this.editor.StyleManager;
                sm.addSector(
                    "image-style",
                    {
                        name: "Image Settings",
                        open: false,
                    },
                    { at: 4 },
                );
                sm.addProperty("image-style", {
                    name: "Image Size Mode",
                    property: "object-fit",
                    type: "select",
                    defaults: "fill",
                    options: [
                        { id: "fill", value: "fill", name: "Fill" },
                        { id: "contain", value: "contain", name: "Contain" },
                        { id: "cover", value: "cover", name: "Cover" },
                        { id: "none", value: "none", name: "None" },
                        { id: "scale-down", value: "scale-down", name: "Scale Down" },
                    ],
                });
                sm.addProperty("image-style", {
                    name: "Image Position",
                    property: "object-position",
                    type: "select",
                    defaults: "center",
                    options: [
                        { id: "top-left", value: "top left", name: "Top Left" },
                        { id: "top", value: "top", name: "Top" },
                        { id: "top-right", value: "top right", name: "Top Right" },
                        { id: "center", value: "center", name: "Center" },
                        { id: "bottom-left", value: "bottom left", name: "Bottom Left" },
                        { id: "bottom", value: "bottom", name: "Bottom" },
                        { id: "bottom-right", value: "bottom right", name: "Bottom Right" },
                    ],
                });

                // Google Fonts //
                const fontProp = sm.getProperty("typography", "font-family") as any;
                if (fontProp) {
                    const existing = fontProp.get("options") || fontProp.getOptions?.() || [];
                    const googleFonts = [
                        { id: "Bebas Neue, sans-serif", label: "Bebas Neue" },
                        { id: "Inter, sans-serif", label: "Inter" },
                        { id: "Montserrat, sans-serif", label: "Montserrat" },
                        { id: "Poppins, sans-serif", label: "Poppins" },
                    ];
                    fontProp.set("options", [...googleFonts, ...existing]);
                }

            });
            this.editor.on("asset:remove", async (asset) => {
                const filename = asset.get("src").split("/").pop();

                await fetch(`${Environment.apiUrl}Upload/Delete`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify(filename),
                });
            });
            this.editor.on("component:selected", (model) => {
                const sector = this.editor.StyleManager.getSector("image-style");
                sector && sector.set("open", model.is("image"));
            });

            // Properties
            this.editor.StyleManager.addProperty("typography", {
                name: "Underline",
                property: "text-decoration",
                type: "select",
                defaults: "none",
                options: [
                    { id: "none", value: "none", name: "None" },
                    { id: "underline", value: "underline", name: "Underline" },
                ],
            });
            this.editor.StyleManager.addProperty("flex", {
                name: "Gap",
                property: "gap",
                type: "number",
                units: ["px", "rem"],
                defaults: "0px",
            });
            this.editor.StyleManager.addProperty("extra", {
                name: "Overflow",
                property: "overflow",
                type: "select",
                defaults: "visible",
                options: [
                    { id: "visible", value: "visible", name: "Visible" },
                    { id: "hidden", value: "hidden", name: "Hidden" },
                    { id: "scroll", value: "scroll", name: "Scroll" },
                    { id: "auto", value: "auto", name: "Auto" },
                ],
            });
            this.editor.StyleManager.addProperty("typography", {
                name: "Line Clamp",
                property: "line-clamp",
                type: "number",
                defaults: String(0),
                min: 0,

                onChange: ({ value }) => {
                    const comp = this.editor.getSelected();
                    if (!comp) return;

                    if (value > 0) {
                        comp.addStyle({
                            overflow: "hidden",
                            display: "-webkit-box",
                            "-webkit-line-clamp": value,
                            "-webkit-box-orient": "vertical",
                        });
                    } else {
                        comp.addStyle({
                            overflow: "",
                            display: "",
                            "-webkit-line-clamp": "",
                            "-webkit-box-orient": "",
                        });
                    }
                },
            });

            this.editor.StyleManager.addProperty("extra", {
                name: "Cursor",
                property: "cursor",
                type: "select",
                defaults: "auto",
                options: [
                    { id: "auto", value: "auto", name: "Auto" },
                    { id: "pointer", value: "pointer", name: "Pointer" },
                    { id: "move", value: "move", name: "Move" },
                    { id: "text", value: "text", name: "Text" },
                    { id: "not-allowed", value: "not-allowed", name: "Not Allowed" },
                ],
            });

            // Buttons & Commands
            this.editor.Panels.addButton("options", [
                {
                    id: "save-project",
                    className: "fa fa-save",
                    command: "custom-save",
                    attributes: { title: "Save Project" },
                },
            ]);
            this.editor.Commands.add("custom-save", {
                async run(editor: Editor) {
                    try {
                        const res = await Promise.resolve(editor.store());
                        if (res && (res["status"] === "error" || res["statusCode"] >= 400 || res["success"] === false))
                            throw new Error("Save returned error");

                        alert("Page saved successfully!");
                    } catch (error) {
                        alert("Error saving page. Page is deleted.");
                        history.back();
                    }
                },
            });
            this.editor.Devices.add({
                id: "mobile-custom",
                name: "Mobile Custom",
                width: "390px",
                widthMedia: "420px",
            });
            this.editor.Commands.add("set-device-mobile", {
                run: (editor) => editor.setDevice("mobile-custom"),
            });

            // DOWNLOAD LINK COMPONENT
            this.editor.DomComponents.addType("download-link", {
                model: {
                    defaults: {
                        tagName: "a",
                        attributes: {
                            href: "",
                            download: "",
                        },
                        content: "Download File",

                        // Visible traits in right panel
                        traits: [
                            {
                                type: "text",
                                name: "href",
                                label: "File URL",
                                placeholder: "https://example.com/assets/pdf/filename.pdf",
                            },
                            {
                                type: "text",
                                name: "download",
                                label: "File Name",
                                placeholder: "Optional filename",
                            },
                        ],
                    },

                    // Trigger rerender when attributes change
                    init() {
                        this.on("change:attributes", () => this.trigger("change:download:update"));
                    },
                },

                view: {
                    init() {
                        this.listenTo(this.model, "change:download:update", this["updateLink"]);
                    },

                    onRender() {
                        this["updateLink"]();
                    },

                    updateLink() {
                        const attrs = this.model.getAttributes();

                        if (attrs["href"]) {
                            this.el.setAttribute("href", attrs["href"]);
                        } else {
                            this.el.removeAttribute("href");
                        }

                        if (attrs["download"]) {
                            this.el.setAttribute("download", attrs["download"]);
                        } else {
                            this.el.removeAttribute("download");
                        }
                    },
                },
            });

            this.editor.Blocks.add("download-link-block", {
                label: "Download Link",
                category: "Basic",
                attributes: { class: "fa fa-download" },
                content: {
                    type: "download-link",
                    content: "Download File",
                    attributes: {
                        href: "https://example.com/assets/pdf/filename.pdf",
                        download: "file.pdf",
                    },
                },
            });

            this.editor.Commands.add("core:undo", {
                run: (editor, sender, options) => {
                    if (options?.fromUndo) return;

                    const um = editor.UndoManager;
                    if (um.hasUndo()) um.undo();
                    else alert("Nothing to undo.");
                },
            });
            this.editor.Commands.add("core:redo", {
                run: (editor, sender, options) => {
                    if (options?.fromRedo) return;

                    const um = editor.UndoManager;
                    if (um.hasRedo()) um.redo();
                    else alert("Nothing to redo.");
                },
            });

            this.editor.Panels.removeButton("options", [
                {
                    id: "gjs-open-import-webpage",
                },
                {
                    id: "export-template",
                },
            ]);
        } else this.isNotExisting = true;
    }

    // ~~~~~~~~~~~~~~~ ASYNC ~~~~~~~~~~~~~~~ //
    async pageExists(pageId: string | null) {
        try {
            const res = await fetch(`${Environment.apiUrl}SectionFormatting/ReadIndividual/${pageId}/true`, {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                },
            });

            const json = await res.json();
            await new Promise((resolve) => setTimeout(resolve, 2000));

            if (json.status === 404) this.authService.handleError(json, false, true);
            this.grapesjs = json;
        } catch (err: any) {
            this.authService.handleError(err, false, true);
        }
    }
    async readAssets() {
        try {
            const res = await fetch(`${Environment.apiUrl}Upload/Read`, {
                method: "GET",
                credentials: "include",
                headers: {
                    Accept: "application/json",
                },
            });
            const result = await res.json();
            const baseUrl = Environment.apiUrl.replace('/api/', '');
            const assets = (result.content ?? []).map((src: string) => ({ src: `${baseUrl}${src}` }));

            this.editor.AssetManager.add(assets);
        } catch (err: any) {
            this.authService.handleError(err);
        }
    }

    // ~~~~~~~~~~~~~~~ MODAL ~~~~~~~~~~~~~~~ //
    setModal(page: Record<string, any>, icon: string, action: string, content: object, message: object) {
        this.page = page;
        this.icon = icon;
        this.action = action;
        this.content = content;
        this.message = message;

        if (action === "Message") this.openModal = true;
        else this.openCRUDModal = true;
    }
    closeCRUDModal(response: Record<string, any>) {
        this.openCRUDModal = false;

        if (response && Object.keys(response).length > 0) {
            this.setModal(this.page, "assets/icon_save.svg", "Message", {}, response);
        }
    }
    closeModal() {
        this.openModal = false;
    }
}
