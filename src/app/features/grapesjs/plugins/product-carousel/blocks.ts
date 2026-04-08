import type { Editor } from "grapesjs";

export default (editor: Editor) => {
    editor.Blocks.add("product-carousel", {
        media: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="1" y="3" width="22" height="18" rx="2" />
            <rect x="3" y="5" width="5" height="7" rx="1" />
            <rect x="9.5" y="5" width="5" height="7" rx="1" />
            <rect x="16" y="5" width="5" height="7" rx="1" />
            <line x1="3" y1="14" x2="8" y2="14" />
            <line x1="3" y1="16" x2="7" y2="16" />
            <line x1="9.5" y1="14" x2="14.5" y2="14" />
            <line x1="9.5" y1="16" x2="13.5" y2="16" />
            <line x1="16" y1="14" x2="21" y2="14" />
            <line x1="16" y1="16" x2="20" y2="16" />
        </svg>`,
        label: "Product Carousel",
        category: "Dynamic",
        select: true,
        content: { type: "product-carousel" },
    });
};
