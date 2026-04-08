import { Editor, StorageManagerConfig, AssetManagerConfig } from "grapesjs";
import { Environment } from "../../../environments/environment";

export const storageManager = (
    pageId: string,
    userId: string,
    state: { isLoading: boolean },
): StorageManagerConfig => ({
    type: "remote",
    autosave: false,
    options: {
        remote: {
            credentials: "include",
            contentTypeJson: true,
            urlLoad: `${Environment.apiUrl}SectionFormatting/ReadGrapesJS/${pageId}`,
            onLoad: (result: any) => {
                var webPage = result.content.data !== null ? JSON.parse(result.content.data) : {};

                state.isLoading = false;
                return webPage;
            },
            urlStore: `${Environment.apiUrl}SectionFormatting/UpdateGrapesJS/${pageId}/${userId}`,
            onStore: (data: any, editor: Editor) => {
                // Get Body
                const mainPage = editor.Pages.getMain();
                const mainComponent = mainPage.getMainComponent();

                // Get children HTML of body
                const childrenHtml = mainComponent
                    .components()
                    .map((childComponent: any) => childComponent.toHTML())
                    .join("");

                // Get children CSS of body
                const childrenCss = editor.getCss({ component: mainComponent });
                const filteredCss = childrenCss
                    ?.replace(/\*\s*\{[^}]*\}/g, "")
                    .replace(/html\s*\{[^}]*\}/g, "")
                    .replace(/body\s*\{[^}]*\}/g, "")
                    .replace(/footer\s*\{[^}]*\}/g, "")
                    .replace(/header\s*\{[^}]*\}/g, "")
                    .replace(/nav\s*\{[^}]*\}/g, "");

                return {
                    Html: childrenHtml,
                    Css: filteredCss,
                    Js: editor.getJs(),
                    Data: JSON.stringify(data),
                };
            },
        },
    },
});
