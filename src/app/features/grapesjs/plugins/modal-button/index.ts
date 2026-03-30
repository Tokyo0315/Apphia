import type { Plugin, BlockProperties } from "grapesjs";
import loadBlocks from "./blocks";
import loadComponents from "./components";

export type PluginOptions = {
    /**
     * The ID used to create the block and component
     * @default 'modal-button'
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
            componentId: "modal-button",
            label: "Modal Button",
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
