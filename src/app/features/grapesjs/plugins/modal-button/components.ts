import type { Component, Editor, TraitProperties } from "grapesjs";
import { RequiredPluginOptions } from ".";

// =============== SWIPER =============== //
import Swiper from "swiper";
import { SwiperOptions } from "swiper/types";
import components from "../slider/components";

export default (editor: Editor, opts: RequiredPluginOptions) => {
    const { Components } = editor;
    const { componentId, label } = opts;

    // ~~~~~ ID ~~~~~ //
    const modalId = "modal";
    const modalContainerId = "modal-container";

    // ~~~~~~~~~~~~~~~ SCRIPT ~~~~~~~~~~~~~~~ //
    const scripts = function (this: { attributes: { id: Attr; class: Attr } }, props: any, componentId: string) {
        // function updateButton(property: any, value: any) {
        //     const buttonComp = this.components().at(0);
        //     if (!buttonComp) return;
        //     if (property === "content") buttonComp.set("content", value);
        //     else buttonComp.addStyle({ [property]: value });
        // }
    };

    // ~~~~~~~~~~~~~~~ STYLE ~~~~~~~~~~~~~~~ //

    // ~~~~~~~~~~~~~~~ TRAITS ~~~~~~~~~~~~~~~ //
    const traits: (string | Partial<TraitProperties>)[] = [
        {
            type: "content",
            name: "changeContent",
            label: "Content",
            changeProp: true,
            value: "Open Modal",
        },
        {
            type: "color",
            name: "changeBackgroundColor",
            label: "Background Color",
            changeProp: true,
            value: "#2E7D32",
        },
        {
            type: "color",
            name: "changeColor",
            label: "color",
            changeProp: true,
            value: "#FFFFFF",
        },
    ];
    const scriptProps = ["changeContent", "changeBackgroundColor", "changeColor"];

    // ~~~~~~~~~~~~~~~ COMMANDS ~~~~~~~~~~~~~~~ //

    // ~~~~~~~~~~~~~~~ COMPONENTS ~~~~~~~~~~~~~~~ //
    Components.addType(componentId, {
        model: {
            defaults: {
                name: label,
                editable: true,
                copyable: true,
                style: {
                    width: "120px",
                    height: "32px",
                },
                components: [
                    {
                        name: "Button",
                        removable: false,
                        selectable: true,
                        draggable: true,
                        dropabble: true,
                        editable: true,
                        copyable: true,
                        stylable: true,
                        content: "Open Modal",
                        attributes: {
                            type: "button",
                            // onclick: 'this.nextElementSibling.style.display = "block"',
                            // onclick: `document.querySelector('#${this.getId()}').style.display = "block"`,
                        },
                        style: {
                            display: "flex",
                            "justify-content": "center",
                            "align-items": "center",

                            border: "none",
                            "border-radius": "4px",
                            cursor: "pointer",

                            // "background-color": "#2E7D32",
                            width: "100%",
                            height: "100%",
                            padding: "0.5rem 1rem",
                            color: "#fff",
                        },
                    },
                    // {
                    //     type: modalId,
                    // },
                ],
                traits: traits,
            },
            init() {
                const wrapper = this.em.getWrapper();
                if (wrapper) {
                    const modalComp = wrapper.append({
                        type: modalId,
                    });

                    const modalModel = Array.isArray(modalComp) ? modalComp[0] : modalComp;
                    const modalIdValue = modalModel.getId();

                    this.addAttributes({
                        onclick: `document.querySelector('#${modalIdValue}').style.display = "block"`,
                    });
                }

                this.on("change:changeContent", () => {
                    this["updateButton"]("content", this.get("changeContent"));
                });
                this.on("change:changeBackgroundColor", () => {
                    this["updateButton"]("background-color", this.get("changeBackgroundColor"));
                });
                this.on("change:changeColor", () => {
                    this["updateButton"]("color", this.get("changeColor"));
                });
            },
            updateButton(property: any, value: any) {
                const buttonComp = this.components().at(0);
                if (!buttonComp) return;

                if (property === "content") buttonComp.set("content", value);
                else buttonComp.addStyle({ [property]: value });
            },
        },
    });

    Components.addType(modalId, {
        model: {
            defaults: {
                name: "Modal",
                removable: false,
                selectable: false,
                draggable: false,
                dropabble: true,
                editable: false,
                copyable: false,
                stylable: false,
                classes: [{ name: `modal`, private: true, protected: true }],
                style: {
                    position: "fixed",
                    display: "none",
                    inset: "0",
                    "z-index": "200",

                    width: "100%",
                    height: "100%",
                },
                components: [
                    {
                        name: "Backdrop",
                        removable: false,
                        selectable: false,
                        draggable: false,
                        dropabble: false,
                        editable: false,
                        copyable: false,
                        stylable: false,
                        classes: [{ name: `backdrop`, private: true, protected: true }],
                        style: {
                            position: "fixed",
                            inset: "0",
                            background: "#6a7282bf",

                            width: "100%",
                            height: "100%",
                        },
                        traits: traits,
                    },
                    {
                        name: "Modal Outer Container",
                        removable: false,
                        selectable: false,
                        draggable: false,
                        dropabble: false,
                        editable: false,
                        copyable: false,
                        stylable: false,
                        classes: [{ name: `modal-outer-container`, private: true, protected: true }],
                        style: {
                            position: "fixed",
                            "z-index": "210",
                            inset: "0",

                            "overflow-y": "auto",
                            width: "100%",
                            height: "100%",
                            padding: "92px 12px",
                        },
                        components: [
                            {
                                name: "Modal Inner Container",
                                removable: false,
                                selectable: false,
                                draggable: false,
                                dropabble: true,
                                editable: false,
                                copyable: false,
                                stylable: false,
                                classes: [{ name: `modal-inner-container`, private: true, protected: true }],
                                style: {
                                    display: "flex",
                                    "min-height": "100%",
                                    "align-items": "center",
                                    "justify-content": "center",
                                },
                                components: [
                                    {
                                        type: modalContainerId,
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        },
    });

    Components.addType(modalContainerId, {
        model: {
            defaults: {
                name: "Modal Container",
                removable: false,
                draggable: false,
                dropabble: false,
                editable: false,
                copyable: false,
                stylable: ["max-width", "width", "min-height", "height"],
                classes: [{ name: `modal-container`, private: true, protected: true }],
                style: {
                    position: "relative",
                    overflow: "hidden",
                    "min-height": "400px",
                    "max-width": "580px",
                    "border-radius": "8px",
                    padding: "8px",

                    display: "flex",
                    "flex-direction": "column",

                    "background-color": "white",
                    width: "580px",
                    height: "auto",
                },
                components: [
                    {
                        name: "Container Header",
                        removable: false,
                        selectable: false,
                        draggable: false,
                        dropabble: true,
                        editable: false,
                        copyable: false,
                        stylable: false,
                        classes: [{ name: `container-header`, private: true, protected: true }],
                        style: {
                            display: "flex",
                            "flex-direction": "row-reverse",
                            "align-items": "center",

                            height: "24px",
                        },
                        components: [
                            {
                                name: "Close",
                                removable: false,
                                selectable: false,
                                draggable: false,
                                dropabble: true,
                                editable: false,
                                copyable: false,
                               stylable: true,
                                classes: [{ name: `close`, private: true, protected: true }],
                                attributes: {
                                    type: "button",
                                    onclick: 'this.closest(".modal").style.display = "none"',
                                },
                                style: {
                                    display: "flex",
                                    height: "24px",
                                    width: "24px",

                                    cursor: "pointer",
                                },
                                content: `
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" data-slot="icon" aria-hidden="true" class="aegh">
                                        <path d="M6 18 18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"></path>
                                    </svg>
                                `,
                            },
                        ],
                    },
                    {
                        name: "Container Body",
                        removable: false,
                        draggable: false,
                        editable: false,
                        copyable: false,
                        stylable: false,
                        classes: [{ name: `container-body`, private: true, protected: true }],
                        style: {
                            flex: "1",
                        },
                    },
                ],
                traits: traits,
            },
        },
    });
};
