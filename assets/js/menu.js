/* ==========================================================
   PAPPRITO NEW MENU
   menu-new.js

   Firebase:
   /products
   /categories
========================================================== */

"use strict";


/* ==========================================================
   GLOBAL STATE
========================================================== */

let products = [];

let categories = [];

let cart = [];

let selectedCategory = "all";

let searchText = "";

let selectedProduct = null;

let modalQuantity = 1;


/* ==========================================================
   CONSTANTS
========================================================== */

const CART_KEY = "pappritoMenuCart";


/* ==========================================================
   DOM
========================================================== */

const productGrid =
    document.getElementById("productGrid");

const categoryList =
    document.getElementById("categoryList");

const productCount =
    document.getElementById("productCount");

const productsTitle =
    document.getElementById("productsTitle");

const loadingState =
    document.getElementById("loadingState");

const emptyState =
    document.getElementById("emptyState");

const menuSearch =
    document.getElementById("menuSearch");

const clearSearch =
    document.getElementById("clearSearch");

const resetFilterBtn =
    document.getElementById("resetFilterBtn");


/* ==========================================================
   DATABASE CHECK
========================================================== */

function getDatabase() {

    if (
        typeof firebase === "undefined"
    ) {

        throw new Error(
            "Firebase SDK is not loaded."
        );

    }


    if (
        typeof db === "undefined" ||
        !db ||
        typeof db.ref !== "function"
    ) {

        throw new Error(
            "Firebase database 'db' is not available."
        );

    }


    return db;

}


/* ==========================================================
   HELPERS
========================================================== */

function formatPrice(value) {

    const price =
        Number(value) || 0;

    return "₱" +
        price.toLocaleString(
            "en-PH",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

}


function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


function getProductName(product) {

    return (
        product.name ||
        product.productName ||
        product.itemName ||
        product.title ||
        "Unnamed Product"
    );

}


function getProductPrice(product) {

    return Number(
        product.price ??
        product.sellingPrice ??
        product.salePrice ??
        0
    ) || 0;

}


function getProductDescription(product) {

    return (
        product.description ||
        product.details ||
        product.productDescription ||
        "Delicious PAPPRITO favorite."
    );

}


function getProductImage(product) {

    return (
        product.image ||
        product.imageUrl ||
        product.photo ||
        product.photoUrl ||
        "../assets/images/no-product.png"
    );

}


function getProductCategory(product) {

    return (
        product.category ||
        product.categoryName ||
        product.categoryId ||
        "Uncategorized"
    );

}


function isProductActive(product) {

    if (
        product.status === undefined ||
        product.status === null ||
        product.status === ""
    ) {

        return true;

    }

    const status =
        String(product.status)
            .toLowerCase()
            .trim();

    return (
        status === "active" ||
        status === "available" ||
        status === "enabled" ||
        status === "true" ||
        status === "1"
    );

}


/* ==========================================================
   LOAD CART
========================================================== */

function loadCart() {

    try {

        const saved =
            localStorage.getItem(CART_KEY);

        if (!saved) {

            cart = [];

            return;

        }

        const parsed =
            JSON.parse(saved);

        cart =
            Array.isArray(parsed)
                ? parsed
                : [];

    } catch (error) {

        console.error(
            "PAPPRITO: Cart load error",
            error
        );

        cart = [];

    }

}


/* ==========================================================
   SAVE CART
========================================================== */

function saveCart() {

    localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart)
    );

    renderCart();

}


/* ==========================================================
   LOAD PRODUCTS
========================================================== */

async function loadProducts() {

    const database =
        getDatabase();

    const snapshot =
        await database
            .ref("products")
            .once("value");

    const data =
        snapshot.val() || {};

    products = Object.entries(data)
        .map(function ([id, product]) {

            return {
                id,
                ...product
            };

        })
        .filter(isProductActive);

    console.log(
        "PAPPRITO PRODUCTS LOADED:",
        products.length
    );

}


/* ==========================================================
   LOAD CATEGORIES
========================================================== */

async function loadCategories() {

    const database =
        getDatabase();

    const snapshot =
        await database
            .ref("categories")
            .once("value");

    const data =
        snapshot.val() || {};

    categories =
        Object.entries(data)
            .map(function ([id, category]) {

                return {
                    id,
                    ...category
                };

            })
            .filter(function (category) {

                if (
                    category.status === undefined ||
                    category.status === null ||
                    category.status === ""
                ) {

                    return true;

                }

                return String(
                    category.status
                ).toLowerCase() === "active";

            });

    console.log(
        "PAPPRITO CATEGORIES LOADED:",
        categories.length
    );

}


/* ==========================================================
   RENDER CATEGORIES
========================================================== */

function renderCategories() {

    categoryList.innerHTML = "";


    const allButton =
        document.createElement("button");

    allButton.type = "button";

    allButton.className =
        "category-btn active";

    allButton.dataset.category =
        "all";

    allButton.textContent =
        "All Menu";

    categoryList.appendChild(
        allButton
    );


    categories.forEach(function (category) {

        const name =
            category.name ||
            category.categoryName ||
            category.title ||
            "Category";

        const button =
            document.createElement("button");

        button.type = "button";

        button.className =
            "category-btn";

        button.dataset.category =
            String(name).toLowerCase();

        button.textContent =
            name;

        categoryList.appendChild(
            button
        );

    });


    categoryList
        .querySelectorAll(".category-btn")
        .forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    categoryList
                        .querySelectorAll(
                            ".category-btn"
                        )
                        .forEach(function (btn) {

                            btn.classList.remove(
                                "active"
                            );

                        });

                    button.classList.add(
                        "active"
                    );

                    selectedCategory =
                        button.dataset.category;

                    renderProducts();

                }
            );

        });

}


/* ==========================================================
   FILTER PRODUCTS
========================================================== */

function getFilteredProducts() {

    return products.filter(function (product) {

        const name =
            getProductName(product)
                .toLowerCase();

        const description =
            getProductDescription(product)
                .toLowerCase();

        const category =
            getProductCategory(product)
                .toLowerCase();

        const matchesSearch =
            !searchText ||
            name.includes(searchText) ||
            description.includes(searchText) ||
            category.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        return (
            matchesSearch &&
            matchesCategory
        );

    });

}


/* ==========================================================
   RENDER PRODUCTS
========================================================== */

function renderProducts() {

    const filtered =
        getFilteredProducts();

    productGrid.innerHTML = "";


    if (productsTitle) {

        if (selectedCategory === "all") {

            productsTitle.textContent =
                "Explore Our Menu";

        } else {

            productsTitle.textContent =
                selectedCategory
                    .replace(/\b\w/g, function (letter) {
                        return letter.toUpperCase();
                    });

        }

    }


    if (productCount) {

        productCount.textContent =
            filtered.length +
            (
                filtered.length === 1
                    ? " item"
                    : " items"
            );

    }


    if (!filtered.length) {

        emptyState.classList.remove(
            "hidden"
        );

        return;

    }


    emptyState.classList.add(
        "hidden"
    );


    filtered.forEach(function (product) {

        const card =
            document.createElement("article");

        card.className =
            "product-card";

        const image =
            escapeHTML(
                getProductImage(product)
            );

        const name =
            escapeHTML(
                getProductName(product)
            );

        const description =
            escapeHTML(
                getProductDescription(product)
            );

        const category =
            escapeHTML(
                getProductCategory(product)
            );

        const price =
            formatPrice(
                getProductPrice(product)
            );


        card.innerHTML = `

            <div
                class="product-image"
                data-product-id="${product.id}">

                <img
                    src="${image}"
                    alt="${name}"
                    loading="lazy"
                    onerror="this.src='../assets/images/no-product.png';">

            </div>


            <div class="product-info">

                <span class="product-category">
                    ${category}
                </span>

                <h3 class="product-name">
                    ${name}
                </h3>

                <p class="product-description">
                    ${description}
                </p>


                <div class="product-bottom">

                    <strong class="product-price">
                        ${price}
                    </strong>

                    <button
                        type="button"
                        class="add-product-btn"
                        data-product-id="${product.id}"
                        aria-label="Add ${name}">

                        <i class="fa-solid fa-plus"></i>

                    </button>

                </div>

            </div>
        `;


        card.querySelector(
            ".product-image"
        ).addEventListener(
            "click",
            function () {

                openProductModal(
                    product.id
                );

            }
        );


        card.querySelector(
            ".product-name"
        ).addEventListener(
            "click",
            function () {

                openProductModal(
                    product.id
                );

            }
        );


        card.querySelector(
            ".add-product-btn"
        ).addEventListener(
            "click",
            function (event) {

                event.stopPropagation();

                addToCart(
                    product,
                    1
                );

            }
        );


        productGrid.appendChild(
            card
        );

    });

}


/* ==========================================================
   PRODUCT MODAL
========================================================== */

function openProductModal(productId) {

    const product =
        products.find(function (item) {

            return String(item.id) ===
                String(productId);

        });


    if (!product) {
        return;
    }


    selectedProduct =
        product;

    modalQuantity = 1;


    document.getElementById(
        "modalImage"
    ).src =
        getProductImage(product);


    document.getElementById(
        "modalCategory"
    ).textContent =
        getProductCategory(product);


    document.getElementById(
        "modalName"
    ).textContent =
        getProductName(product);


    document.getElementById(
        "modalDescription"
    ).textContent =
        getProductDescription(product);


    document.getElementById(
        "modalPrice"
    ).textContent =
        formatPrice(
            getProductPrice(product)
        );


    updateModal();


    document.getElementById(
        "productModal"
    ).classList.remove(
        "hidden"
    );


    document.body.style.overflow =
        "hidden";

}


function closeProductModal() {

    document.getElementById(
        "productModal"
    ).classList.add(
        "hidden"
    );

    document.body.style.overflow =
        "";

    selectedProduct =
        null;

}


function updateModal() {

    document.getElementById(
        "modalQuantity"
    ).textContent =
        modalQuantity;


    if (!selectedProduct) {
        return;
    }


    const total =
        getProductPrice(
            selectedProduct
        ) *
        modalQuantity;


    document.getElementById(
        "modalTotal"
    ).textContent =
        formatPrice(total);

}


/* ==========================================================
   ADD TO CART
========================================================== */

function addToCart(
    product,
    quantity
) {

    const id =
        String(product.id);


    const existing =
        cart.find(function (item) {

            return String(item.id) === id;

        });


    if (existing) {

        existing.quantity +=
            quantity;

    } else {

        cart.push({

            id: product.id,

            name:
                getProductName(product),

            price:
                getProductPrice(product),

            image:
                getProductImage(product),

            category:
                getProductCategory(product),

            quantity:
                quantity

        });

    }


    saveCart();


    showToast(
        getProductName(product) +
        " added to cart"
    );

}


/* ==========================================================
   CHANGE CART QUANTITY
========================================================== */

function changeCartQuantity(
    productId,
    change
) {

    const item =
        cart.find(function (cartItem) {

            return String(cartItem.id) ===
                String(productId);

        });


    if (!item) {
        return;
    }


    item.quantity += change;


    if (item.quantity <= 0) {

        cart =
            cart.filter(function (cartItem) {

                return String(cartItem.id) !==
                    String(productId);

            });

    }


    saveCart();

}


/* ==========================================================
   REMOVE CART ITEM
========================================================== */

function removeCartItem(productId) {

    cart =
        cart.filter(function (item) {

            return String(item.id) !==
                String(productId);

        });


    saveCart();

}


/* ==========================================================
   CART TOTAL
========================================================== */

function getCartSubtotal() {

    return cart.reduce(
        function (total, item) {

            return total +
                (
                    Number(item.price) *
                    Number(item.quantity)
                );

        },
        0
    );

}


/* ==========================================================
   RENDER CART
========================================================== */

function renderCart() {

    const cartContent =
        document.getElementById(
            "cartContent"
        );

    const emptyCart =
        document.getElementById(
            "emptyCart"
        );

    const cartFooter =
        document.getElementById(
            "cartFooter"
        );


    cartContent.innerHTML = "";


    let itemCount = 0;

    cart.forEach(function (item) {

        itemCount +=
            Number(item.quantity) || 0;


        const itemElement =
            document.createElement("div");

        itemElement.className =
            "cart-item";


        const itemTotal =
            Number(item.price) *
            Number(item.quantity);


        itemElement.innerHTML = `

            <div class="cart-item-image">

                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.name)}"
                    onerror="this.src='../assets/images/no-product.png';">

            </div>


            <div>

                <div class="cart-item-name">
                    ${escapeHTML(item.name)}
                </div>

                <div class="cart-item-price">
                    ${formatPrice(item.price)}
                </div>


                <div class="cart-quantity">

                    <button
                        type="button"
                        data-action="minus">

                        <i class="fa-solid fa-minus"></i>

                    </button>

                    <strong>
                        ${item.quantity}
                    </strong>

                    <button
                        type="button"
                        data-action="plus">

                        <i class="fa-solid fa-plus"></i>

                    </button>

                </div>


                <button
                    type="button"
                    class="cart-remove">

                    Remove

                </button>

            </div>


            <strong class="cart-item-total">

                ${formatPrice(itemTotal)}

            </strong>

        `;


        itemElement
            .querySelector(
                '[data-action="minus"]'
            )
            .addEventListener(
                "click",
                function () {

                    changeCartQuantity(
                        item.id,
                        -1
                    );

                }
            );


        itemElement
            .querySelector(
                '[data-action="plus"]'
            )
            .addEventListener(
                "click",
                function () {

                    changeCartQuantity(
                        item.id,
                        1
                    );

                }
            );


        itemElement
            .querySelector(
                ".cart-remove"
            )
            .addEventListener(
                "click",
                function () {

                    removeCartItem(
                        item.id
                    );

                }
            );


        cartContent.appendChild(
            itemElement
        );

    });


    if (!cart.length) {

        emptyCart.classList.remove(
            "hidden"
        );

        cartFooter.classList.add(
            "hidden"
        );

    } else {

        emptyCart.classList.add(
            "hidden"
        );

        cartFooter.classList.remove(
            "hidden"
        );

    }


    const subtotal =
        getCartSubtotal();


    document.getElementById(
        "cartSubtotal"
    ).textContent =
        formatPrice(subtotal);


    document.getElementById(
        "cartTotal"
    ).textContent =
        formatPrice(subtotal);


    document.getElementById(
        "headerCartCount"
    ).textContent =
        itemCount;

}


/* ==========================================================
   OPEN CART
========================================================== */

function openCart() {

    document.getElementById(
        "cartDrawer"
    ).classList.add(
        "active"
    );

    document.getElementById(
        "cartOverlay"
    ).classList.add(
        "active"
    );

    document.body.style.overflow =
        "hidden";

}


/* ==========================================================
   CLOSE CART
========================================================== */

function closeCart() {

    document.getElementById(
        "cartDrawer"
    ).classList.remove(
        "active"
    );

    document.getElementById(
        "cartOverlay"
    ).classList.remove(
        "active"
    );

    document.body.style.overflow =
        "";

}


/* ==========================================================
   TOAST
========================================================== */

let toastTimer = null;


function showToast(message) {

    const toast =
        document.getElementById(
            "toast"
        );

    document.getElementById(
        "toastMessage"
    ).textContent =
        message;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            2200
        );

}


/* ==========================================================
   SEARCH
========================================================== */

function handleSearch() {

    searchText =
        menuSearch.value
            .toLowerCase()
            .trim();

    renderProducts();

}


/* ==========================================================
   RESET FILTER
========================================================== */

function resetFilters() {

    searchText = "";

    selectedCategory =
        "all";


    menuSearch.value =
        "";


    categoryList
        .querySelectorAll(
            ".category-btn"
        )
        .forEach(function (button) {

            button.classList.remove(
                "active"
            );

        });


    const allButton =
        categoryList.querySelector(
            '[data-category="all"]'
        );


    if (allButton) {

        allButton.classList.add(
            "active"
        );

    }


    renderProducts();

}


/* ==========================================================
   CHECKOUT
========================================================== */

function goToCheckout() {

    if (!cart.length) {

        showToast(
            "Your cart is empty."
        );

        return;

    }


    window.location.href =
        "checkout.html";

}


/* ==========================================================
   EVENTS
========================================================== */

function initializeEvents() {


    /* SEARCH */

    menuSearch.addEventListener(
        "input",
        handleSearch
    );


    clearSearch.addEventListener(
        "click",
        function () {

            menuSearch.value =
                "";

            handleSearch();

            menuSearch.focus();

        }
    );


    resetFilterBtn.addEventListener(
        "click",
        resetFilters
    );


    /* CART */

    document.getElementById(
        "headerCartBtn"
    ).addEventListener(
        "click",
        openCart
    );


    document.getElementById(
        "closeCartBtn"
    ).addEventListener(
        "click",
        closeCart
    );


    document.getElementById(
        "cartOverlay"
    ).addEventListener(
        "click",
        closeCart
    );


    document.getElementById(
        "startOrderingBtn"
    ).addEventListener(
        "click",
        closeCart
    );


    document.getElementById(
        "checkoutBtn"
    ).addEventListener(
        "click",
        goToCheckout
    );


    /* PRODUCT MODAL */

    document.getElementById(
        "closeProductModal"
    ).addEventListener(
        "click",
        closeProductModal
    );


    document.getElementById(
        "modalBackdrop"
    ).addEventListener(
        "click",
        closeProductModal
    );


    document.getElementById(
        "modalMinus"
    ).addEventListener(
        "click",
        function () {

            if (modalQuantity > 1) {

                modalQuantity--;

                updateModal();

            }

        }
    );


    document.getElementById(
        "modalPlus"
    ).addEventListener(
        "click",
        function () {

            modalQuantity++;

            updateModal();

        }
    );


    document.getElementById(
        "modalAddBtn"
    ).addEventListener(
        "click",
        function () {

            if (!selectedProduct) {
                return;
            }


            addToCart(
                selectedProduct,
                modalQuantity
            );


            closeProductModal();

            openCart();

        }
    );


    /* ESCAPE */

    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key !== "Escape") {
                return;
            }

            closeProductModal();

            closeCart();

        }
    );

}


/* ==========================================================
   INITIALIZE
========================================================== */

async function initializeMenu() {

    try {

        console.log(
            "PAPPRITO NEW MENU INITIALIZING..."
        );


        loadCart();


        await Promise.all([
            loadProducts(),
            loadCategories()
        ]);


        renderCategories();

        renderProducts();

        renderCart();


        loadingState.classList.add(
            "hidden"
        );


        console.log(
            "PAPPRITO NEW MENU READY"
        );

        console.log(
            "Products:",
            products.length
        );

        console.log(
            "Categories:",
            categories.length
        );


    } catch (error) {

        console.error(
            "PAPPRITO MENU ERROR:",
            error
        );


        loadingState.classList.add(
            "hidden"
        );


        productGrid.innerHTML = `

            <div
                style="
                    grid-column:1/-1;
                    padding:50px 20px;
                    text-align:center;
                ">

                <h3>
                    Unable to load menu
                </h3>

                <p style="color:#888;margin-top:8px;">
                    Please check your internet connection
                    and try again.
                </p>

                <button
                    onclick="location.reload()"
                    class="primary-btn"
                    style="margin-top:20px;">

                    Try Again

                </button>

            </div>

        `;

    }

}


/* ==========================================================
   START
========================================================== */

if (
    document.readyState === "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            initializeEvents();

            initializeMenu();

        }
    );

} else {

    initializeEvents();

    initializeMenu();

}
