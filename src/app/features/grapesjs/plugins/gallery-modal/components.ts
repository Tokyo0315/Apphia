import type { Editor } from "grapesjs";

export default (editor: Editor) => {
    const { Components } = editor;

    // ~~~~~~~~~~~~~~~ SCRIPT (runs in canvas & public site) ~~~~~~~~~~~~~~~ //
    // IMPORTANT: No async/await — GrapesJS serializes this function as a string.
    const script = function (this: HTMLElement) {
        var el = this;

        var items = el.querySelectorAll(".gallery-item");
        var overlays = el.querySelectorAll(".gallery-modal-overlay");

        function lockScroll() {
            document.body.style.overflow = "hidden";
            document.documentElement.style.overflow = "hidden";
        }

        function unlockScroll() {
            document.body.style.overflow = "";
            document.documentElement.style.overflow = "";
        }

        // Wire each .gallery-item to open its corresponding modal overlay and lock scroll
        for (var i = 0; i < items.length; i++) {
            (function (index) {
                items[index].addEventListener("click", function () {
                    if (overlays[index]) {
                        (overlays[index] as HTMLElement).style.display = "flex";
                        lockScroll();
                    }
                });
            })(i);
        }

        // Wire close buttons inside each overlay
        for (var j = 0; j < overlays.length; j++) {
            (function (overlay) {
                // Close on .gallery-modal-close click
                var closeBtn = overlay.querySelector(".gallery-modal-close");
                if (closeBtn) {
                    closeBtn.addEventListener("click", function () {
                        (overlay as HTMLElement).style.display = "none";
                        unlockScroll();
                    });
                }

                // Close on overlay background click
                overlay.addEventListener("click", function (e: any) {
                    if (e.target === overlay) {
                        (overlay as HTMLElement).style.display = "none";
                        unlockScroll();
                    }
                });
            })(overlays[j]);
        }

        // Keyboard: Escape closes any open overlay
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") {
                for (var k = 0; k < overlays.length; k++) {
                    if ((overlays[k] as HTMLElement).style.display === "flex") {
                        (overlays[k] as HTMLElement).style.display = "none";
                        unlockScroll();
                    }
                }
            }
        });
    };

    // ~~~~~~~~~~~~~~~ COMPONENT ~~~~~~~~~~~~~~~ //
    Components.addType("gallery-with-modal", {
        // Auto-detect existing gallery sections when parsing raw HTML
        isComponent(el) {
            if (el.tagName === "DIV" || el.tagName === "SECTION") {
                var hasItems = el.querySelector && el.querySelector(".gallery-item");
                var hasOverlays = el.querySelector && el.querySelector(".gallery-modal-overlay");
                if (el.id === "gallery-section" || (hasItems && hasOverlays)) {
                    return { type: "gallery-with-modal" };
                }
            }
            return false;
        },
        model: {
            defaults: {
                name: "Gallery With Modal",
                script: script,
            },
        },
    });

    // ~~~~~~~~~~~~~~~ ON LOAD: Re-type gallery components from saved JSON ~~~~~~~~~~~~~~~ //
    // isComponent only fires on raw HTML parsing, NOT on JSON load.
    // When loading from saved data, gallery sections may have type "" (default).
    // Walk the component tree and fix them.
    editor.on("load", () => {
        const wrapper = editor.getWrapper();
        if (!wrapper) return;

        const allComponents: any[] = [];
        const collect = (comp: any) => {
            allComponents.push(comp);
            comp.components().each(collect);
        };
        wrapper.components().each(collect);

        allComponents.forEach((comp) => {
            // Skip if already correctly typed
            if (comp.get("type") === "gallery-with-modal") return;

            const attrs = comp.getAttributes();
            const id = attrs.id || "";
            const el = comp.getEl();

            // Check by id
            if (id === "gallery-section") {
                comp.set("type", "gallery-with-modal");
                comp.set("script", script);
                return;
            }

            // Check by children: has both .gallery-item and .gallery-modal-overlay
            if (el) {
                var hasItems = el.querySelector(".gallery-item");
                var hasOverlays = el.querySelector(".gallery-modal-overlay");
                if (hasItems && hasOverlays) {
                    comp.set("type", "gallery-with-modal");
                    comp.set("script", script);
                }
            }
        });
    });
};
