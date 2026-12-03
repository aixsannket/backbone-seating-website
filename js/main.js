
/* Backbone Seating LLP — Catalogue and Product Detail Interactions */

const CONTACT = {
    whatsapp: "918698395157",
    phone: "+91 86983 95157",
    email: "backbonesatara@gmail.com"
};

const raw = window.BACKBONE_CHAIRS_DATA || {};

const categories = [
    "All",
    "Revolving Chairs",
    "Visiting Chairs",
    "Office Chairs"
];

const path = (folder, file) =>
    `assets/chairs/${encodeURIComponent(folder)}/${file
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;

const viewName = file => {
    const s = file.replace(/\.[^.]+$/, "").trim().toLowerCase();

    const known = {
        f: "Front View",
        fro: "Front View",
        ff: "Front View",
        front: "Front View",
        b: "Back View",
        back: "Back View",
        fb: "Back View",
        fd: "Front Diagonal View",
        ffd: "Final Front Diagonal View",
        bd: "Back Diagonal View",
        fbf: "Final Back View",
        br: "Back View – Red Cushion",
        "rear view ergonomic office chair": "Back View",
        "front digno": "Front Diagonal View",
        "g b": "Grey Back View",
        "g bd": "Grey Back Diagonal View",
        "g fd": "Grey Front Diagonal View"
    };

    return known[s] ||
        (/^[a-z0-9 _-]+$/i.test(s)
            ? `Additional Image (${s.toUpperCase()})`
            : s);
};

const imgs = folder =>
    (raw[folder] || []).map((file, i) => ({
        file,
        label: /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(
            file.replace(/\.[^.]+$/, "")
        )
            ? `Gallery Image ${i + 1}`
            : viewName(file),
        src: path(folder, file)
    }));

// Prefer front-diagonal image for initial presentation.
const preferredImageIndex = images => {
    if (!images || !images.length) return 0;

    const label = x =>
        (x.label || "")
            .toLowerCase()
            .replace(/[^a-z]+/g, " ")
            .trim();

    let i = images.findIndex(x =>
        /front diagonal/.test(label(x))
    );

    if (i >= 0) return i;

    i = images.findIndex(x =>
        /^front view$/.test(label(x)) ||
        /^final front view$/.test(label(x))
    );

    if (i >= 0) return i;

    i = images.findIndex(x =>
        /front/.test(label(x)) &&
        !/back/.test(label(x))
    );

    return i >= 0 ? i : 0;
};

const preferredImage = images =>
    images?.[preferredImageIndex(images)] ||
    images?.[0] ||
    null;


// PRODUCT CATEGORY MAPPING
// Based on the catalogue classification previously supplied.

const revolvingModels = new Set([
    "009",
    "112",
    "923",
    "551",
    "552",
    "166",
    "306",
    "929",
    "809",
    "8013 REV",
    "191-B",
    "995",
    "SLEEK MB",
    "SLEEK HB",
    "836",
    "992",
    "831",
    "12 GOLF",
    "638",
    "717",
    "813",
    "832",
    "903",
    "1100",
    "BX",
    "M10C"
]);

const visitingModels = new Set([
    "821",
    "300",
    "012",
    "826",
    "8013",
    "817",
    "822",
    "MST"
]);

const categoryFor = model => {
    const key = String(model)
        .trim()
        .toUpperCase()
        .replace(/\s+/g, " ");

    if (revolvingModels.has(key)) {
        return "Revolving Chairs";
    }

    if (visitingModels.has(key)) {
        return "Visiting Chairs";
    }

    console.warn(
        `No catalogue category mapping found for model: ${model}`
    );

    return "Visiting Chairs";
};


// PRODUCT CREATION

const single = (
    folder,
    name = folder,
    catalogueModel = name
) => {
    const category = categoryFor(catalogueModel);

    return {
        id: folder,
        sku: folder,
        name,
        category,
        categories: [category, "Office Chairs"],
        variants: [
            {
                id: folder,
                label: "Standard",
                images: imgs(folder)
            }
        ]
    };
};


// ALL 36 PRODUCT FOLDERS
// Each folder has its own independent product entry.

const products = [
    single("009"),

    single("012"),

    single("12 Golf", "12 Golf", "12 GOLF"),

    single("112", "112", "112"),

    single("166"),

    single("191", "191-B", "191-B"),

    single("300"),

    single("306"),

    single("551"),

    single("552"),

    single("638"),

    single("717"),

    single("809 High Back", "809 High Back", "809"),

    single("809 Low Back", "809 Low Back", "809"),

    single("813"),

    single("817", "817", "817"),

    single("821"),

    single("822", "822", "822"),

    single("826"),

    single("831"),

    single("832"),

    single("836"),

    single("903"),

    single("923"),

    single("929"),

    single("929 Leaf", "929 Leaf", "929"),

    single("992"),

    single("995"),

    single("1100"),

    single("8013", "8013", "8013"),

    single("8013 Rev", "8013 Rev", "8013 REV"),

    single("BX"),

    single("M10C", "M10C", "M10C"),

    single("MST", "MST", "MST"),

    single("Sleek High Back", "Sleek High Back", "SLEEK HB"),

    single("Sleek Medium Back", "Sleek Medium Back", "SLEEK MB")
];


// DIAGNOSTICS
// Products are never silently removed because of missing images.

products.forEach(product => {
    const imageCount = product.variants.reduce(
        (total, variant) => total + variant.images.length,
        0
    );

    if (imageCount === 0) {
        console.warn(
            `No images mapped for product folder: ${product.id}`
        );
    }
});

console.log(
    `Backbone Seating: ${products.length} product entries loaded.`
);


let activeCategory = "All";
let currentProduct = null;
let currentVariant = null;
let currentAngle = 0;

const $ = selector =>
    document.querySelector(selector);

const $$ = selector =>
    [...document.querySelectorAll(selector)];

const wa = message =>
    `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;

const generalMessage = () =>
    "Hello Backbone Seating LLP, I am interested in your chair collection. Please share your product catalogue and quotation.";


// WHATSAPP LINKS

function setWhatsAppLinks() {
    $$("[data-wa]").forEach(a => {
        a.href = wa(generalMessage());
        a.target = "_blank";
        a.rel = "noopener";
    });

    const l = $("#contactList");

    if (l) {
        l.innerHTML = `
            <li>
                WhatsApp:
                <a href="${wa(generalMessage())}" target="_blank">
                    ${CONTACT.phone}
                </a>
            </li>
            <li>
                Email:
                <a href="mailto:${CONTACT.email}">
                    ${CONTACT.email}
                </a>
            </li>
        `;
    }

    const f = $("#footerContact");

    if (f) {
        f.innerHTML = `
            <li>
                <a href="${wa(generalMessage())}" target="_blank">
                    WhatsApp
                </a>
            </li>
            <li>
                <a href="mailto:${CONTACT.email}">
                    ${CONTACT.email}
                </a>
            </li>
            <li>${CONTACT.phone}</li>
        `;
    }
}


// CATEGORY FILTERS

function renderFilters() {
    const f = $("#filters");

    if (!f) return;

    f.innerHTML = categories.map(c => `
        <button
            class="filter ${c === activeCategory ? "active" : ""}"
            data-cat="${c}"
        >
            ${c}
        </button>
    `).join("");

    $$(".filter").forEach(b => {
        b.onclick = () => {
            activeCategory = b.dataset.cat;
            renderFilters();
            renderGrid();
        };
    });
}


// SEARCH AND FILTER

function filtered() {
    const q = ($("#searchInput")?.value || "")
        .trim()
        .toLowerCase();

    return products.filter(p =>
        (
            activeCategory === "All" ||
            p.categories.includes(activeCategory)
        ) &&
        (
            `${p.name} ${p.sku} ${p.category} ${
                p.variants.map(v =>
                    v.label + " " + v.id
                ).join(" ")
            }`
        ).toLowerCase().includes(q)
    );
}


// PRODUCT GRID

function renderGrid() {
    const list = filtered();
    const g = $("#chairGrid");
    const e = $("#emptyState");
    const c = $("#resultCount");

    if (c) {
        c.textContent =
            `Showing ${list.length} of ${products.length} models`;
    }

    if (e) {
        e.hidden = !!list.length;
    }

    if (!g) return;

    g.innerHTML = list.map(p => {
        const image = preferredImage(
            p.variants[0].images
        );

        return `
            <article
                class="chair-card"
                data-sku="${p.id}"
                tabindex="0"
                role="button"
            >
                <div class="chair-img">
                    <img
                        loading="lazy"
                        src="${image?.src || ""}"
                        alt="${p.name}"
                    >
                    <span class="chair-badge">${p.sku}</span>
                </div>

                <div class="chair-info">
                    <span class="chip">${p.category}</span>
                    <h3>${p.name}</h3>
                    <p>View available images</p>
                </div>
            </article>
        `;
    }).join("");

    $$(".chair-card").forEach(card => {
        const open = () => {
            openModal(
                products.find(p => p.id === card.dataset.sku)
            );
        };

        card.onclick = open;

        card.onkeydown = e => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open();
            }
        };
    });
}


// ENQUIRY DROPDOWN

function renderProductSelect() {
    const s = $("#f-product");

    if (!s) return;

    s.innerHTML =
        '<option value="">Select A Design</option>' +
        products.map(p => `
            <option value="${p.name}">
                ${p.sku} — ${p.category}
            </option>
        `).join("");
}


// FOOTER CATEGORIES

function renderFooterCats() {
    const e = $("#footerCats");

    if (e) {
        e.innerHTML = `
            <li><a href="#collection">Revolving Chairs</a></li>
            <li><a href="#collection">Visiting Chairs</a></li>
            <li><a href="#collection">Office Chairs</a></li>
        `;
    }
}


// HOMEPAGE ROTATING SHOWCASE




function heroShowcase() {
    const showcaseFolders = [
        "Sleek High Back",
        "992",
        "836",
        "903"
    ];

    const showcase = showcaseFolders
        .map(folder => ({
            name: folder,
            sku: folder === "Sleek High Back" ? "Sleek HB" : folder,
            images: imgs(folder)
        }))
        .filter(chair => chair.images.length > 0);

    const grid = document.querySelector("#heroChairGrid");

    if (!grid || !showcase.length) {
        console.error("Homepage showcase: container or chair images missing.");
        return;
    }

    let index = 0;

    function showChair() {
        const chair = showcase[index];
        const photo = preferredImage(chair.images);

        if (!photo) return;

        const tile = document.createElement("div");
        tile.className = "hero-chair-item";

        const image = document.createElement("img");
        image.src = photo.src;
        image.alt = chair.name;
        image.loading = "eager";

        image.onerror = function () {
            console.error("Homepage image failed to load:", photo.src);
        };

        const label = document.createElement("span");
        label.textContent = chair.sku;

        tile.appendChild(image);
        tile.appendChild(label);

        grid.replaceChildren(tile);
    }

    showChair();

    if (window.backboneHeroTimer) {
        clearInterval(window.backboneHeroTimer);
    }

    window.backboneHeroTimer = setInterval(() => {
        index = (index + 1) % showcase.length;
        showChair();
    }, 3000);
}

// PRODUCT DETAIL MODAL

function openModal(p) {
    if (!p) return;

    currentProduct = p;
    currentVariant = p.variants[0];

    currentAngle = preferredImageIndex(
        currentVariant.images
    );

    $("#modal").classList.add("open");
    $("#modal").setAttribute("aria-hidden", "false");

    $("#mName").textContent = p.name;
    $("#mCat").textContent = p.category;

    $("#mBlurb").textContent =
        "Select an available colour or finish and browse the product images. Contact us for a quotation.";

    renderVariants();
    renderAngles();
    updateImage();
    updateProductWA();
}


function renderVariants() {
    const w = $("#mVariants");

    if (!w) return;

    if (currentProduct.variants.length < 2) {
        w.hidden = true;
        w.innerHTML = "";
        return;
    }

    w.hidden = false;

    w.innerHTML = `
        <p class="variant-heading">
            Select colour / finish
        </p>

        <div class="variant-options">
            ${currentProduct.variants.map(v => `
                <button
                    type="button"
                    class="variant-option ${
                        v.id === currentVariant.id ? "active" : ""
                    }"
                    data-variant="${v.id}"
                >
                    ${v.label}
                </button>
            `).join("")}
        </div>
    `;

    $$("[data-variant]").forEach(b => {
        b.onclick = () => {
            currentVariant = currentProduct.variants.find(
                v => v.id === b.dataset.variant
            );

            currentAngle = preferredImageIndex(
                currentVariant.images
            );

            renderVariants();
            renderAngles();
            updateImage();
            updateProductWA();
        };
    });
}



function updateImage() {
    const a = currentVariant.images;

    if (!a.length) {
        $("#mImg").removeAttribute("src");
        $("#mImg").alt = "Product images not available";
        $("#mSku").textContent = currentVariant.id;
        $("#mPrev").hidden = true;
        $("#mNext").hidden = true;
        return;
    }

    currentAngle = Math.max(
        0,
        Math.min(currentAngle, a.length - 1)
    );


  const image = $("#mImg");
  const stage = $("#viewerStage");

  // Preserve the complete original photograph and its proportions.
  image.style.setProperty("display", "block");
  image.style.setProperty("width", "auto", "important");
  image.style.setProperty("height", "auto", "important");
  image.style.setProperty("max-width", "100%");
  image.style.setProperty("max-height", "100%");
  image.style.setProperty("object-fit", "contain", "important");
  image.style.setProperty("object-position", "center center");
  image.style.setProperty("padding", "0");

  // Give the complete photograph enough vertical space.
  if (stage) {
      stage.style.setProperty("height", "min(72vh, 760px)");
      stage.style.setProperty("min-height", "320px");
      stage.style.setProperty("display", "flex");
      stage.style.setProperty("align-items", "center");
      stage.style.setProperty("justify-content", "center");
  }

    // Maintain the modal image frame.
    if (stage) {
        stage.style.setProperty(
            "height",
            "min(68vh, 620px)"
        );
        stage.style.setProperty("min-height", "320px");
        stage.style.setProperty("overflow", "hidden");
    }

    image.src = a[currentAngle].src;

    image.alt =
        `${currentProduct.name} ${currentVariant.label} ${a[currentAngle].label}`;

    $("#mSku").textContent = currentVariant.id;

    $("#mPrev").hidden =
        $("#mNext").hidden = a.length < 2;
}



function renderAngles() {
    const w = $("#mAngles");
    const a = currentVariant.images;

    if (!w) return;

    w.innerHTML = a.map((x, i) => `
        <button
            type="button"
            class="${i === currentAngle ? "active" : ""}"
            data-angle="${i}"
        >
            ${x.label}
        </button>
    `).join("");

    $$("[data-angle]").forEach(b => {
        b.onclick = () => {
            currentAngle = Number(b.dataset.angle);
            renderAngles();
            updateImage();
        };
    });
}


// PRODUCT WHATSAPP ENQUIRY

function updateProductWA() {
    const l = $("#mWa");

    if (!l) return;

    l.href = wa(
        `Hello Backbone Seating LLP, I am interested in ${currentProduct.name} (${currentProduct.sku}), variant: ${currentVariant.label} [${currentVariant.id}]. Please share the quotation and product details.`
    );

    l.target = "_blank";
    l.rel = "noopener";
}


// CLOSE MODAL

function closeModal() {
    $("#modal").classList.remove("open");
    $("#modal").setAttribute("aria-hidden", "true");
}


// THEME TOGGLE

function setupTheme() {
    const root = document.documentElement;
    const toggle = $("#themeToggle");

    const stored = localStorage.getItem("backbone-theme");

    const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    const apply = theme => {
        root.dataset.theme = theme;

        const dark = theme === "dark";

        if (toggle) {
            toggle.setAttribute(
                "aria-pressed",
                String(dark)
            );

            toggle.setAttribute(
                "aria-label",
                dark
                    ? "Switch to light theme"
                    : "Switch to dark theme"
            );

            toggle.title = dark
                ? "Switch to light theme"
                : "Switch to dark theme";
        }
    };

    apply(
        stored === "dark" || stored === "light"
            ? stored
            : (prefersDark ? "dark" : "light")
    );

    toggle?.addEventListener("click", () => {
        const next =
            root.dataset.theme === "dark"
                ? "light"
                : "dark";

        apply(next);

        localStorage.setItem("backbone-theme", next);
    });
}


// WEBSITE SETUP

function setup() {
    setupTheme();

    renderFilters();
    renderGrid();
    renderProductSelect();
    renderFooterCats();

    heroShowcase();
    setWhatsAppLinks();

    $("#searchInput")?.addEventListener(
        "input",
        renderGrid
    );

    $("#clearSearch")?.addEventListener("click", () => {
        activeCategory = "All";

        $("#searchInput").value = "";

        renderFilters();
        renderGrid();
    });

    $$("#modal [data-close]").forEach(x => {
        x.onclick = closeModal;
    });

    $("#mPrev")?.addEventListener("click", () => {
        if (!currentVariant?.images.length) return;

        currentAngle =
            (currentAngle + currentVariant.images.length - 1) %
            currentVariant.images.length;

        renderAngles();
        updateImage();
    });

    $("#mNext")?.addEventListener("click", () => {
        if (!currentVariant?.images.length) return;

        currentAngle =
            (currentAngle + 1) %
            currentVariant.images.length;

        renderAngles();
        updateImage();
    });

    $("#mForm")?.addEventListener("click", () => {
        closeModal();

        $("#inquiry").scrollIntoView({
            behavior: "smooth"
        });

        if (currentProduct) {
            $("#f-product").value = currentProduct.name;
        }
    });

    $("#burger")?.addEventListener("click", () => {
        $("#nav").classList.toggle("menu-open");

        $("#burger").setAttribute(
            "aria-expanded",
            $("#nav").classList.contains("menu-open")
                ? "true"
                : "false"
        );
    });

    $("#inquiryForm")?.addEventListener("submit", e => {
        e.preventDefault();

        const d = new FormData(e.target);

        if (!d.get("name") || !d.get("phone")) {
            alert(
                "Please fill in Full name and Phone / WhatsApp."
            );
            return;
        }

        window.open(
            wa(
                `Product Inquiry\n\nName: ${d.get("name")}\nCompany: ${d.get("company") || "Individual customer"}\nEmail: ${d.get("email") || "-"}\nPhone: ${d.get("phone")}\nCity/Country: ${d.get("city") || "-"}\nDesign: ${d.get("product") || "-"}\nQuantity: ${d.get("qty") || "-"}\nBuyer type: ${d.get("type") || "-"}\nMessage: ${d.get("message") || "-"}`
            ),
            "_blank"
        );
    });

    $("#year").textContent = new Date().getFullYear();

    $$("[data-count]").forEach(el => {
        el.textContent = el.dataset.count;
    });
}


// START WEBSITE

document.addEventListener(
    "DOMContentLoaded",
    setup
);
