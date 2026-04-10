import type { Editor } from "grapesjs";
import type { ProductCarouselOptions } from ".";

export default (editor: Editor, opts: ProductCarouselOptions) => {
    const { Components } = editor;
    const apiUrl = opts.apiUrl;

    // ~~~~~~~~~~~~~~~ SCRIPT (runs in canvas & public site) ~~~~~~~~~~~~~~~ //
    // IMPORTANT: No async/await here — GrapesJS serializes this function as a string
    // and runs it in the canvas/public site where __async helper doesn't exist.
    const script = function (this: HTMLElement, props: any) {
        var el = this;
        var id = el.getAttribute("id") || "";
        var apiBase = props["pc-apiUrl"] || "";
        var category = props["pc-category"] || "";
        var productLimit = props["pc-productLimit"] || 8;
        var slidesPerView = props["pc-slidesPerView"] || 4;
        var autoplay = props["pc-autoplay"] || false;
        var spaceBetween = props["pc-spaceBetween"] || 24;
        var showDescription = props["pc-showDescription"] !== false;
        var showCategory = props["pc-showCategory"] !== false;
        var showReadMore = props["pc-showReadMore"] !== false;
        var readMoreUrl = props["pc-readMoreUrl"] || "#";
        var cardBorderRadius = props["pc-cardBorderRadius"] || 12;
        var imgHeight = props["pc-imgHeight"] || "200px";

        var url = category
            ? apiBase + "Product/Read/Website?category=" + encodeURIComponent(category)
            : apiBase + "Product/Read/Website";

        fetch(url)
            .then(function (res) {
                return res.json();
            })
            .then(function (json) {
                var products = (json.content || []).slice(0, productLimit);

                if (products.length === 0) {
                    el.innerHTML = '<div style="text-align:center;padding:2rem;color:#999;">No products found.</div>';
                    return;
                }

                var baseUrl = apiBase.replace("/api/", "");

                var slidesHtml = "";
                products.forEach(function (p: any) {
                    var imgSrc = p.image ? baseUrl + p.image : "";
                    slidesHtml +=
                        '<div class="swiper-slide">' +
                        '<div class="pc-card" style="border-radius:' + cardBorderRadius + 'px;overflow:hidden;background:#f5f5f5;height:100%;display:flex;flex-direction:column;">' +
                        '<div style="padding:12px 12px 0 12px;">' +
                        (imgSrc
                            ? '<img src="' + imgSrc + '" alt="' + (p.name || "") + '" style="width:100%;height:' + imgHeight + ';object-fit:cover;display:block;border-radius:8px;" />'
                            : '<div style="width:100%;height:' + imgHeight + ';background:#e0e0e0;display:flex;align-items:center;justify-content:center;color:#999;border-radius:8px;">No Image</div>') +
                        "</div>" +
                        '<div style="padding:16px;flex:1;display:flex;flex-direction:column;text-align:left;">' +
                        '<h3 style="margin:0 0 2px 0;font-family:Inter,sans-serif;font-weight:700;font-size:20px;color:#000000;line-height:1.2;">' + (p.name || "") + "</h3>" +
                        (showCategory && p.category
                            ? '<p style="margin:0 0 12px 0;font-family:Inter,sans-serif;font-weight:400;font-size:16px;line-height:24px;color:#000000;">' + p.category + "</p>"
                            : "") +
                        (showDescription && p.description
                            ? '<p style="margin:0 0 16px 0;font-family:Inter,sans-serif;font-weight:400;font-size:16px;line-height:24px;color:#000000;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;flex:1;">' + p.description + "</p>"
                            : "") +
                        (showReadMore
                            ? '<a href="' + readMoreUrl + '" style="font-family:Inter,sans-serif;font-weight:700;font-size:20px;color:#098E49;text-decoration:none;display:block;text-align:center;margin-top:auto;">Read More</a>'
                            : "") +
                        "</div>" +
                        "</div>" +
                        "</div>";
                });

                el.innerHTML =
                    '<div class="swiper-wrapper">' +
                    slidesHtml +
                    "</div>";

                // Init Swiper
                var initSwiper = function () {
                    var config: any = {
                        loop: products.length > slidesPerView,
                        speed: 600,
                        slidesPerView: Math.min(slidesPerView, products.length),
                        spaceBetween: spaceBetween,
                        autoplay: {
                            delay: autoplay ? 3000 : 5000,
                            disableOnInteraction: false,
                        },
                        breakpoints: {
                            0: { slidesPerView: 1, spaceBetween: 16 },
                            640: { slidesPerView: Math.min(2, slidesPerView), spaceBetween: spaceBetween },
                            1024: { slidesPerView: Math.min(slidesPerView, products.length), spaceBetween: spaceBetween },
                        },
                    };

                    new (window as any)["Swiper"]("#" + id, config);
                };

                if (typeof (window as any)["Swiper"] === "undefined") {
                    var scriptEl = document.createElement("script");
                    scriptEl.onload = initSwiper;
                    scriptEl.src = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js";
                    document.body.appendChild(scriptEl);

                    var link = document.createElement("link");
                    link.rel = "stylesheet";
                    link.href = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css";
                    document.head.appendChild(link);
                } else {
                    initSwiper();
                }
            })
            .catch(function () {
                el.innerHTML = '<div style="text-align:center;padding:2rem;color:#c00;">Failed to load products.</div>';
            });
    };

    // ~~~~~~~~~~~~~~~ STYLES ~~~~~~~~~~~~~~~ //
    const styles = `
    .product-carousel.swiper {
        position: relative;
        overflow: hidden;
        font-family: 'Inter', sans-serif;
    }
    .product-carousel .swiper-slide {
        height: auto;
    }
    .product-carousel .pc-card {
        transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .product-carousel .pc-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }
    `;

    // ~~~~~~~~~~~~~~~ TRAITS ~~~~~~~~~~~~~~~ //
    const scriptProps = [
        "pc-apiUrl",
        "pc-category",
        "pc-productLimit",
        "pc-slidesPerView",
        "pc-autoplay",
        "pc-spaceBetween",
        "pc-showDescription",
        "pc-showCategory",
        "pc-showReadMore",
        "pc-readMoreUrl",
        "pc-cardBorderRadius",
        "pc-imgHeight",
    ];

    const traits = [
        {
            type: "select",
            name: "pc-category",
            label: "Category Filter",
            changeProp: true,
            options: [{ id: "", name: "All Categories" }],
            default: "",
        },
        {
            type: "number",
            name: "pc-productLimit",
            label: "Product Limit",
            changeProp: true,
            min: 1,
            max: 100,
            step: 1,
            default: 8,
        },
        {
            type: "number",
            name: "pc-slidesPerView",
            label: "Cards per View",
            changeProp: true,
            min: 1,
            max: 6,
            step: 1,
            default: 4,
        },
        {
            type: "number",
            name: "pc-spaceBetween",
            label: "Space Between (px)",
            changeProp: true,
            min: 0,
            max: 64,
            step: 4,
            default: 24,
        },
        {
            type: "checkbox",
            name: "pc-autoplay",
            label: "Autoplay",
            changeProp: true,
            default: false,
        },
        {
            type: "checkbox",
            name: "pc-showDescription",
            label: "Show Description",
            changeProp: true,
            default: true,
        },
        {
            type: "checkbox",
            name: "pc-showCategory",
            label: "Show Category",
            changeProp: true,
            default: true,
        },
        {
            type: "checkbox",
            name: "pc-showReadMore",
            label: "Show Read More",
            changeProp: true,
            default: true,
        },
        {
            type: "text",
            name: "pc-readMoreUrl",
            label: "Read More URL",
            changeProp: true,
            placeholder: "/products",
            default: "#",
        },
        {
            type: "number",
            name: "pc-cardBorderRadius",
            label: "Card Border Radius",
            changeProp: true,
            min: 0,
            max: 32,
            step: 2,
            default: 12,
        },
        {
            type: "text",
            name: "pc-imgHeight",
            label: "Image Height",
            changeProp: true,
            placeholder: "200px",
            default: "200px",
        },
    ];

    // ~~~~~~~~~~~~~~~ COMPONENT ~~~~~~~~~~~~~~~ //
    Components.addType("product-carousel", {
        model: {
            defaults: {
                name: "Product Carousel",
                droppable: false,
                copyable: true,
                classes: [
                    { name: "product-carousel", private: true, protected: true },
                    { name: "swiper", private: true, protected: true },
                ],
                style: {
                    width: "100%",
                    padding: "2rem 3rem",
                },
                "pc-apiUrl": apiUrl,
                traits: traits,
                styles: styles,
                script: script,
                "script-props": scriptProps,
            },
            init() {
                // Load categories for the filter dropdown (no async/await)
                var self = this;
                fetch(apiUrl + "ProductCategory/GetAll", { credentials: "include" })
                    .then(function (res) {
                        return res.json();
                    })
                    .then(function (json) {
                        var categories = json.content || [];
                        var trait = self.getTrait("pc-category");
                        if (trait) {
                            var options = [{ id: "", name: "All Categories" }].concat(
                                categories.map(function (c: any) {
                                    return { id: c.label, name: c.label };
                                }),
                            );
                            trait.set("options", options);
                        }
                    })
                    .catch(function () {});
            },
        },
    });
};
