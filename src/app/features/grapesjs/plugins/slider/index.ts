import type { Plugin, BlockProperties } from "grapesjs";
import loadBlocks from "./blocks";
import loadComponents from "./components";

export type PluginOptions = {
    /**
     * The ID used to create the block and component
     * @default 'navbar'
     */
    componentId?: string;

    /**
     * The label used for the block and the component.
     * @default 'Navbar'
     */
    label?: string;

    /**
     * Object to extend the default block. Pass a falsy value to avoid adding the block.
     * @example
     * { category: 'Extra', ... }
     */
    block?: Partial<BlockProperties>;
};

export type RequiredPluginOptions = Required<PluginOptions>;

const plugin: Plugin<PluginOptions> = (editor) => {
    const options: RequiredPluginOptions[] = [
        {
            componentId: "sb--au",
            label: "Slider Bullets (Autoplay)",
            block: {},
        },
        {
            componentId: "sb",
            label: "Slider Bullets",
            block: {},
        },
        {
            componentId: "sn-au",
            label: "Slider Navigations (Autoplay)",
            block: {},
        },
        {
            componentId: "sn",
            label: "Slider Navigations",
            block: {},
        },
        {
            componentId: "scf-au",
            label: "Slider Coverflow (Autoplay)",
            block: {},
        },
        {
            componentId: "scf",
            label: "Slider Coverflow",
            block: {},
        },
    ];

    options.forEach((opt: RequiredPluginOptions) => {
        loadBlocks(editor, opt);
        loadComponents(editor, opt);
    });
};

export { plugin as default };

export {};
