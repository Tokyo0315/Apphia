import type { Component, Editor, TraitProperties } from "grapesjs";
import { RequiredPluginOptions } from ".";

// =============== SWIPER =============== //
import Swiper from "swiper";
import { SwiperOptions } from "swiper/types";

export default (editor: Editor, opts: RequiredPluginOptions) => {
    const { Components } = editor;
    const { componentId, label } = opts;

    // ~~~~~~~~~~~~~~~ SCRIPT ~~~~~~~~~~~~~~~ //
    const scripts = function (this: { attributes: { id: Attr; class: Attr } }, props: any, editor: Editor) {
        const id = this.attributes["id"]["value"];
        const label = this.attributes["class"]["value"];

        const initLib = function () {
            const config: SwiperOptions = {};
            config.watchOverflow = true;
            config.loop = true;
            config.speed = 1000;
            // config.grabCursor = true;
            config.slidesPerView = props["slidesPerView"] ?? 1;

            if (label.includes("sb")) {
                config.pagination = {
                    el: ".swiper-dots",
                    clickable: true,
                    dynamicBullets: props["sb-dynamicBullets"] ?? false,
                    dynamicMainBullets: 1,
                    type: "bullets",
                };

                if (props["sb-fadeEffect"] === true) {
                    config.effect = "fade";
                    config.fadeEffect = {
                        crossFade: true,
                    };
                }
            }
            if (label.includes("sn")) {
                config.spaceBetween = props["sn-spaceBetween"] ?? 1;
                config.navigation = {
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev",
                };
            }
            if (label.includes("scf")) {
                config.centeredSlides = true;
                config.navigation = {
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev",
                };
                config.effect = "coverflow";
                config.coverflowEffect = {
                    rotate: 0,
                    stretch: 64,
                    depth: 640,
                    modifier: 0.32,
                    slideShadows: true,
                };
            }

            if (label.includes("au")) {
                config.autoplay = {
                    delay: 10000,
                    disableOnInteraction: true,
                };
            }

            const swiper = new (window as any)["Swiper"](`#${id}`, config);
        };

        if (typeof (window as any)["Swiper"] == "undefined") {
            const script = document.createElement("script");
            script.onload = initLib;
            script.src = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js";
            document.body.appendChild(script);

            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css";
            document.head.appendChild(link);
        } else {
            initLib();
        }
    };

    function swiperFinder(
        component: Component,
        iteration: number,
    ): {
        sliderComponent: Component | undefined;
        swiper: Swiper | undefined;
    } {
        iteration--;

        const frame = editor.Canvas.getFrameEl();
        const container = frame?.contentDocument?.querySelector(`#${component.getId()}`) as HTMLElement & {
            swiper?: any;
        };
        const swiper = container?.swiper;

        return swiper === undefined && iteration >= 0
            ? swiperFinder(component.parent() as Component, iteration)
            : {
                  sliderComponent: component.find(`#${component.getId()} .swiper-wrapper`)[0],
                  swiper: swiper,
              };
    }

    // ~~~~~~~~~~~~~~~ STYLE ~~~~~~~~~~~~~~~ //
    const styles = `
    :root {
        --swiper-pagination-color: #2E7D32;
        --swiper-pagination-left: auto;
        --swiper-pagination-right: 8px;
        --swiper-pagination-bottom: 8px;
        --swiper-pagination-top: auto;
        --swiper-pagination-fraction-color: inherit;
        --swiper-pagination-progressbar-bg-color: rgba(0, 0, 0, 0.25);
        --swiper-pagination-progressbar-size: 4px;
        --swiper-pagination-bullet-size: 12px;
        --swiper-pagination-bullet-width: 12px;
        --swiper-pagination-bullet-height: 12px;
        --swiper-pagination-bullet-inactive-color: #000;
        --swiper-pagination-bullet-inactive-opacity: 0.2;
        --swiper-pagination-bullet-opacity: 1;
        --swiper-pagination-bullet-horizontal-gap: 4px;
        --swiper-pagination-bullet-vertical-gap: 6px;

        --swiper-navigation-size: 2rem;
        --swiper-navigation-top-offset: 50%;
        --swiper-navigation-sides-offset: 24px;
        --swiper-navigation-color: #2E7D32;
    }
    .${componentId}.container {
        position: relative;
    }
      
    .${componentId}.container, .${componentId} .swiper-slide {
        overflow: visible;
    }

    .${componentId} .swiper-dots {
        position: absolute;
        z-index: 10;
        left: 0;
        right: 0;

        width: fit-content !important;
        margin-inline: auto;
    }

    .${componentId} .swiper-pagination-bullet {
        border-radius: 1000px
    }

    .${componentId} .swiper-wrapper:empty::before {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        
        white-space: pre-wrap;
        content: "ADD SLIDES IN SETTINGS";
        color: #a6a6a6;
        font-size: 2rem;
    }

    .${componentId} .swiper-slide:empty::before {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        
        white-space: pre-wrap;
        content: "SLIDE";
        color: #a6a6a6;
        font-size: 2rem;
    }

    .swiper-horizontal>.swiper-pagination-bullets.swiper-pagination-bullets-dynamic, .swiper-pagination-horizontal.swiper-pagination-bullets.swiper-pagination-bullets-dynamic {
        left: 0 !important;
        transform: none !important;
    }
  `;

    // ~~~~~~~~~~~~~~~ TRAITS ~~~~~~~~~~~~~~~ //
    const traits: (string | Partial<TraitProperties>)[] = [
        {
            type: "button",
            name: "autoplay",
            label: "Autoplay (Internal only)",
            text: "Pause",
            command: (editor: Editor) => {
                const component = editor.getSelected();
                if (!component) return;

                const { sliderComponent, swiper } = swiperFinder(component, 3);
                if (!swiper) return;

                const buttonEl = document.querySelectorAll(".gjs-btn-prim")[0] as HTMLElement;
                if (!buttonEl) return;

                if (swiper.autoplay.running) {
                    swiper.autoplay.stop();
                    buttonEl.innerHTML = "Run";
                } else {
                    swiper.autoplay.start();
                    buttonEl.innerHTML = "Pause";
                }
            },
        },
        {
            type: "button",
            name: "addSlide",
            label: "Add a slide",
            text: "+",
            command: (editor: Editor) => {
                const component = editor.getSelected();
                if (!component) return;

                const { sliderComponent, swiper } = swiperFinder(component, 3);
                if (sliderComponent && swiper) {
                    sliderComponent.append({
                        type: "swiper-slide",
                    });
                    swiper.update();
                    swiper.updateSlides();
                }
            },
        },
        {
            type: "number",
            name: "slidesPerView",
            label: "Slides per View",
            changeProp: true,
            min: 1,
            max: 4,
            step: 1,
            value: 1,
        },
        {
            type: "checkbox",
            name: "sb-fadeEffect",
            label: "Fade Effect",
            changeProp: true,
            default: false,
        },
        {
            type: "checkbox",
            name: "sb-dynamicBullets",
            label: "Dynamic Bullets",
            changeProp: true,
            default: false,
        },
        {
            type: "select",
            name: "sb-bulletType",
            label: "Bullet Type",
            changeProp: true,
            options: [
                { id: "circle", name: "Circle" },
                { id: "pill", name: "Pill" },
            ],
            default: "circle",
        },
        {
            type: "color",
            name: "sb-bulletColor",
            label: "Bullet Color",
            changeProp: true,
            value: "#2E7D32",
        },
        {
            type: "number",
            name: "sn-spaceBetween",
            label: "Space between Slides",
            changeProp: true,
            min: 1,
            max: 16,
            step: 1,
            value: 1,
        },
        {
            type: "color",
            name: "sn-arrowColor",
            label: "Arrow Color",
            changeProp: true,
            value: "#2E7D32",
        },
        {
            type: "color",
            name: "scf-arrowColor",
            label: "Arrow Color",
            changeProp: true,
            value: "#2E7D32",
        },
    ];
    const scriptProps = ["prefix", "slidesPerView", "sb-fadeEffect", "sb-dynamicBullets", "sn-spaceBetween"];

    // ~~~~~~~~~~~~~~~ COMMANDS ~~~~~~~~~~~~~~~ //
    editor.on("component:remove", (removed) => {
        if (removed.get("classes").some((cls: any) => cls.id === "swiper-slide")) {
            const component = editor.getSelected();
            if (!component) return;

            const { sliderComponent, swiper } = swiperFinder(component, 3);
            if (sliderComponent && swiper) {
                swiper.update();
                swiper.updateSlides();

                sliderComponent.view?.render();
            }
        }
    });

    // ~~~~~~~~~~~~~~~ COMPONENTS ~~~~~~~~~~~~~~~ //
    Components.addType(componentId, {
        model: {
            defaults: {
                name: label,
                droppable: false,
                editable: false,
                copyable: false,
                classes: [
                    { name: `${componentId}`, private: true, protected: true },
                    { name: `container`, private: true, protected: true },
                ],
                style: {
                    width: "100%",
                    height: "200px",
                    padding: "1rem",
                },
                components: componentId.includes("sb")
                    ? [
                          {
                              name: "Wrapper",
                              removable: false,
                              selectable: false,
                              draggable: false,
                              droppable: false,
                              editable: false,
                              copyable: false,
                              stylable: false,
                              classes: [{ name: `swiper-wrapper`, private: true, protected: true }],
                              "script-props": scriptProps,
                              traits: traits,
                          },
                          {
                              name: "Dots",
                              removable: false,
                              selectable: false,
                              draggable: false,
                              droppable: false,
                              editable: false,
                              copyable: false,
                              stylable: false,
                              classes: [{ name: `swiper-dots`, private: true, protected: true }],
                          },
                      ]
                    : [
                          {
                              name: "Wrapper",
                              removable: false,
                              selectable: false,
                              draggable: false,
                              droppable: false,
                              editable: false,
                              copyable: false,
                              stylable: false,
                              classes: [{ name: `swiper-wrapper`, private: true, protected: true }],
                              "script-props": scriptProps,
                              traits: traits,
                          },
                          {
                              name: "Previous",
                              removable: false,
                              selectable: false,
                              draggable: false,
                              droppable: false,
                              editable: false,
                              copyable: false,
                              stylable: false,
                              classes: [{ name: `swiper-button-prev`, private: true, protected: true }],
                          },
                          {
                              name: "Next",
                              removable: false,
                              selectable: false,
                              draggable: false,
                              droppable: false,
                              editable: false,
                              copyable: false,
                              stylable: false,
                              classes: [{ name: `swiper-button-next`, private: true, protected: true }],
                          },
                      ],
                traits:
                    opts.label.includes("Navigations") && opts.label.includes("Autoplay")
                        ? traits.filter((trait: any) => !trait.name.includes("sb-") && !trait.name.includes("scf-"))
                        : opts.label.includes("Navigations")
                          ? traits.filter(
                                (trait: any) =>
                                    trait["name"] !== "autoplay" &&
                                    !trait.name.includes("sb-") &&
                                    !trait.name.includes("scf-"),
                            )
                          : opts.label.includes("Coverflow") && opts.label.includes("Autoplay")
                            ? traits.filter((trait: any) => !trait.name.includes("sn-") && !trait.name.includes("sb-"))
                            : opts.label.includes("Coverflow")
                              ? traits.filter(
                                    (trait: any) =>
                                        trait["name"] !== "autoplay" &&
                                        !trait.name.includes("sn-") &&
                                        !trait.name.includes("sb-"),
                                )
                              : opts.label.includes("Bullets") && opts.label.includes("Autoplay")
                                ? traits.filter(
                                      (trait: any) => !trait.name.includes("sn-") && !trait.name.includes("scf-"),
                                  )
                                : opts.label.includes("Bullets")
                                  ? traits.filter(
                                        (trait: any) =>
                                            trait["name"] !== "autoplay" &&
                                            !trait.name.includes("sn-") &&
                                            !trait.name.includes("scf-"),
                                    )
                                  : traits.filter(
                                        (trait: any) =>
                                            trait["name"] !== "autoplay" &&
                                            !trait.name.includes("sn-") &&
                                            !trait.name.includes("scf-"),
                                    ),
                // traits: traits,
                styles: styles,
                script: scripts,
                "script-props": scriptProps,
            },
            init() {
                this.on("change:sb-bulletType", this["handleDotChange"]);
                this.on("change:sb-bulletColor", this["handleDotColorChange"]);
                this.on("change:sn-arrowColor", this["handleSNArrowColorChange"]);
                this.on("change:scf-arrowColor", this["handleSCFArrowColorChange"]);
            },
            handleDotChange() {
                const bulletType = this.getTrait("sb-bulletType").getValue();
                const currentComponentId = this.getId();
                const selector = `#${currentComponentId} .swiper-pagination-bullet`;

                const width = bulletType === "circle" ? "12px" : "48px";

                editor.Css.setRule(selector, {
                    width: width,
                });
            },
            handleDotColorChange() {
                const newColor = this.getTrait("sb-bulletColor").getValue();
                const currentComponentId = this.getId();
                const selector = `#${currentComponentId} .swiper-pagination-bullet-active`;

                editor.Css.setRule(selector, {
                    "background-color": newColor,
                });
            },
            handleSNArrowColorChange() {
                const newColor = this.getTrait("sn-arrowColor").getValue();
                const currentComponentId = this.getId();

                editor.Css.setRule(`#${currentComponentId} .swiper-button-prev`, {
                    color: newColor,
                });
                editor.Css.setRule(`#${currentComponentId} .swiper-button-next`, {
                    color: newColor,
                });
            },
            handleSCFArrowColorChange() {
                const newColor = this.getTrait("scf-arrowColor").getValue();
                const currentComponentId = this.getId();

                editor.Css.setRule(`#${currentComponentId} .swiper-button-prev`, {
                    color: newColor,
                });
                editor.Css.setRule(`#${currentComponentId} .swiper-button-next`, {
                    color: newColor,
                });
            },
        },
    });

    Components.addType("swiper-slide", {
        model: {
            defaults: {
                name: "Slide",
                draggable: false,
                editable: false,
                classes: [{ name: `swiper-slide`, private: true, protected: true }],
                // "script-props": scriptProps,
                // traits: traits,
            },
        },
    });
};
