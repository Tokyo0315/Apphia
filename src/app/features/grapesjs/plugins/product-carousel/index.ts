import type { Plugin } from "grapesjs";
import loadBlocks from "./blocks";
import loadComponents from "./components";

export type ProductCarouselOptions = {
    apiUrl: string;
};

const plugin: Plugin<ProductCarouselOptions> = (editor, opts) => {
    loadComponents(editor, opts);
    loadBlocks(editor);
};

export { plugin as default };
