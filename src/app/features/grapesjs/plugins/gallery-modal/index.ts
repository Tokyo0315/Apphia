import type { Plugin } from "grapesjs";
import loadComponents from "./components";

const plugin: Plugin = (editor) => {
    loadComponents(editor);
};

export { plugin as default };
