/* =========================================================
   PAPPRITO CHECKOUT
   Menu Cart → Checkout → Firebase /orders
========================================================= */

"use strict";


/* =========================================================
   FIREBASE CONFIG
   Exact PAPPRITO Firebase Configuration
========================================================= */

const firebaseConfig = {
    apiKey: "AIzaSyAV9T5w_1azmPHIJcZpraXP06ITt7jHeuA",
    authDomain: "papprito-orders.firebaseapp.com",
    databaseURL: "https://papprito-orders-default-rtdb.firebaseio.com",
    projectId: "papprito-orders",
    storageBucket: "papprito-orders.firebasestorage.app",
    messagingSenderId: "831941801424",
    appId: "1:831941801424:web:40a99cdfb312dac2d275d5"
};


/* =========================================================
   FIREBASE INITIALIZATION
========================================================= */

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.database();


/* =========================================================
   SETTINGS
========================================================= */

const CHECKOUT_CART_STORAGE = "pappritoMenuCart";

const DEFAULT_IMAGE =
    "../assets/images/no-product.png";

const DELIVERY_FEE = 0;


/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let checkoutCart = [];

let checkoutSubtotal = 0;

let checkoutDeliveryFee = DELIVERY_FEE;

let checkoutGrandTotal = 0;

let isSubmittingOrder = false;


/* =========================================================
   START CHECKOUT
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeCheckoutPage
);


function initializeCheckoutPage() {

    console.log(
        "PAPPRITO CHECKOUT: Initializing..."
    );


    loadCheckoutCart();

    renderCheckoutItems();

    initializeOrderTypeEvents();

    initializePlaceOrder();

    initializeSuccessModal();

    updateCheckoutTotals();

}


/* =========================================================
   LOAD CART
========================================================= */

function loadCheckoutCart() {

    try {

        const savedCart =
            localStorage.getItem(
                CHECKOUT_CART_STORAGE
            );


        if (!savedCart) {

            checkoutCart = [];

            return;
        }


        const parsedCart =
            JSON.parse(savedCart);


        if (!Array.isArray(parsedCart)) {

            checkoutCart = [];

            return;
        }


        checkoutCart = parsedCart
            .filter(item =>
                item &&
                item.name &&
                Number(item.quantity) > 0
            )
            .map(item => ({

                id:
                    item.id ||
                    "",

                name:
                    item.name ||
                    "Unnamed Product",

                categoryName:
                    item.categoryName ||
                    item.category ||
                    "",

                description:
                    item.description ||
                    "",

                image:
                    item.image ||
                    DEFAULT_IMAGE,

                sellingPrice:
                    Number(item.sellingPrice) ||
                    Number(item.price) ||
                    0,

                quantity:
                    Number(item.quantity) ||
                    1

            }));


        console.log(
            "PAPPRITO CHECKOUT CART:",
            checkoutCart
        );

    } catch (error) {

        console.error(
            "Failed to load checkout cart:",
            error
        );

        checkoutCart = [];

    }

}


/* =========================================================
   RENDER CHECKOUT ITEMS
========================================================= */

function renderCheckoutItems() {

    const container =
        document.getElementById(
            "checkoutItems"
        );


    if (!container) {
        return;
    }


    if (checkoutCart.length === 0) {

        container.innerHTML = `
            <div class="checkout-empty">
                <strong>Your cart is empty</strong>
                <span>Please return to the menu and add items.</span>
            </div>
        `;

        return;
    }


    let html = "";


    checkoutCart.forEach(item => {

        const price =
            Number(item.sellingPrice) || 0;


        const quantity =
            Number(item.quantity) || 1;


        const itemTotal =
            price * quantity;


        html += `
            <div class="checkout-item">

                <img
                    class="checkout-item-image"
                    src="${escapeHtml(item.image || DEFAULT_IMAGE)}"
                    alt="${escapeHtml(item.name)}"
                    onerror="this.src='${DEFAULT_IMAGE}'"
                >

                <div class="checkout-item-info">

                    <div class="checkout-item-name">
                        ${escapeHtml(item.name)}
                    </div>

                    ${
                        item.categoryName
                            ? `
                                <div class="checkout-item-category">
                                    ${escapeHtml(item.categoryName)}
                                </div>
                              `
                            : ""
                    }

                    <div class="checkout-item-price">
                        ${formatCurrency(itemTotal)}
                    </div>

                </div>

                <div class="checkout-item-qty">
                    ×${quantity}
                </div>

            </div>
        `;

    });


    container.innerHTML = html;

}


/* =========================================================
   UPDATE TOTALS
========================================================= */

function updateCheckoutTotals() {

    checkoutSubtotal =
        checkoutCart.reduce(
            (total, item) => {

                const price =
                    Number(item.sellingPrice) || 0;

                const quantity =
                    Number(item.quantity) || 0;

                return total +
                    (price * quantity);

            },
            0
        );


    checkoutDeliveryFee =
        getDeliveryFee();


    checkoutGrandTotal =
        checkoutSubtotal +
        checkoutDeliveryFee;


    const subtotalElement =
        document.getElementById(
            "checkoutSubtotal"
        );


    const deliveryElement =
        document.getElementById(
            "checkoutDelivery"
        );


    const grandTotalElement =
        document.getElementById(
            "checkoutGrandTotal"
        );


    if (subtotalElement) {

        subtotalElement.textContent =
            formatCurrency(
                checkoutSubtotal
            );

    }


    if (deliveryElement) {

        deliveryElement.textContent =
            formatCurrency(
                checkoutDeliveryFee
            );

    }


    if (grandTotalElement) {

        grandTotalElement.textContent =
            formatCurrency(
                checkoutGrandTotal
            );

    }


    updateItemCount();

}


/* =========================================================
   ITEM COUNT
========================================================= */

function updateItemCount() {

    const element =
        document.getElementById(
            "summaryItemCount"
        );


    if (!element) {
        return;
    }


    const totalItems =
        checkoutCart.reduce(
            (total, item) => {

                return total +
                    (Number(item.quantity) || 0);

            },
            0
        );


    element.textContent =
        totalItems === 1
            ? "1 item"
            : `${totalItems} items`;

}


/* =========================================================
   DELIVERY FEE
========================================================= */

function getDeliveryFee() {

    const orderType =
        document.querySelector(
            'input[name="orderType"]:checked'
        );


    if (!orderType) {
        return DELIVERY_FEE;
    }


    /*
        Currently delivery fee is ₱0.00.

        We keep this as a separate function
        so it can easily be changed later.
    */

    if (orderType.value === "Delivery") {

        return DELIVERY_FEE;

    }


    return 0;

}


/* =========================================================
   ORDER TYPE EVENTS
========================================================= */

function initializeOrderTypeEvents() {

    const orderTypeInputs =
        document.querySelectorAll(
            'input[name="orderType"]'
        );


    orderTypeInputs.forEach(input => {

        input.addEventListener(
            "change",
            function () {

                updateConditionalFields();

                updateCheckoutTotals();

            }
        );

    });


    updateConditionalFields();

}


/* =========================================================
   CONDITIONAL FIELDS
========================================================= */

function updateConditionalFields() {

    const selected =
        document.querySelector(
            'input[name="orderType"]:checked'
        );


    const tableWrapper =
        document.getElementById(
            "tableNumberWrapper"
        );


    const deliveryWrapper =
        document.getElementById(
            "deliveryAddressWrapper"
        );


    if (tableWrapper) {

        tableWrapper.style.display =
            selected &&
            selected.value === "Dine-in"
                ? "block"
                : "none";

    }


    if (deliveryWrapper) {

        deliveryWrapper.style.display =
            selected &&
            selected.value === "Delivery"
                ? "block"
                : "none";

    }

}


/* =========================================================
   PLACE ORDER BUTTON
========================================================= */

function initializePlaceOrder() {

    const button =
        document.getElementById(
            "placeOrderBtn"
        );


    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        submitOrder
    );

}


/* =========================================================
   SUBMIT ORDER
========================================================= */

async function submitOrder() {

    if (isSubmittingOrder) {
        return;
    }


    /* -----------------------------------------
       CHECK CART
    ----------------------------------------- */

    if (!checkoutCart.length) {

        showToast(
            "Your cart is empty.",
            "error"
        );

        return;
    }


    /* -----------------------------------------
       GET CUSTOMER INFORMATION
    ----------------------------------------- */

    const customerName =
        getInputValue(
            "customerName"
        );


    const customerMobile =
        getInputValue(
            "customerMobile"
        );


    const branch =
        getInputValue(
            "customerBranch"
        );


    const orderType =
        getSelectedValue(
            "orderType"
        );


    const paymentMethod =
        getSelectedValue(
            "paymentMethod"
        );


    const notes =
        getInputValue(
            "orderNotes"
        );


    const tableNumber =
        getInputValue(
            "tableNumber"
        );


    const deliveryAddress =
        getInputValue(
            "deliveryAddress"
        );


    /* -----------------------------------------
       VALIDATION
    ----------------------------------------- */

    if (!customerName) {

        showToast(
            "Please enter your full name.",
            "error"
        );

        focusElement(
            "customerName"
        );

        return;
    }


    if (!customerMobile) {

        showToast(
            "Please enter your mobile number.",
            "error"
        );

        focusElement(
            "customerMobile"
        );

        return;
    }


    if (!branch) {

        showToast(
            "Please select a branch.",
            "error"
        );

        focusElement(
            "customerBranch"
        );

        return;
    }


    if (!orderType) {

        showToast(
            "Please select an order type.",
            "error"
        );

        return;
    }


    if (
        orderType === "Dine-in" &&
        !tableNumber
    ) {

        showToast(
            "Please enter your table number.",
            "error"
        );

        focusElement(
            "tableNumber"
        );

        return;
    }


    if (
        orderType === "Delivery" &&
        !deliveryAddress
    ) {

        showToast(
            "Please enter your delivery address.",
            "error"
        );

        focusElement(
            "deliveryAddress"
        );

        return;
    }


    if (!paymentMethod) {

        showToast(
            "Please select a payment method.",
            "error"
        );

        return;
    }


    /* -----------------------------------------
       CONFIRM SUBMISSION
    ----------------------------------------- */

    const button =
        document.getElementById(
            "placeOrderBtn"
        );


    setSubmitButtonState(
        button,
        true
    );


    isSubmittingOrder = true;


    try {

        /* -----------------------------------------
           CREATE FIREBASE ORDER REFERENCE
        ----------------------------------------- */

        const orderRef =
            db
                .ref("orders")
                .push();


        const firebaseOrderId =
            orderRef.key;


        /* -----------------------------------------
           CREATE ORDER NUMBER
        ----------------------------------------- */

        const orderNumber =
            generateOrderNumber();


        /* -----------------------------------------
           PREPARE ITEMS
        ----------------------------------------- */

        const orderItems =
            checkoutCart.map(item => {

                const price =
                    Number(item.sellingPrice) || 0;

                const quantity =
                    Number(item.quantity) || 1;

                return {

                    productId:
                        item.id || "",

                    name:
                        item.name || "",

                    categoryName:
                        item.categoryName || "",

                    description:
                        item.description || "",

                    image:
                        item.image || DEFAULT_IMAGE,

                    price:
                        price,

                    quantity:
                        quantity,

                    total:
                        price * quantity

                };

            });


        /* -----------------------------------------
           CURRENT TIME
        ----------------------------------------- */

        const now =
            new Date();


        const createdAt =
            now.toISOString();


        const timestamp =
            firebase.database.ServerValue.TIMESTAMP;


        /* -----------------------------------------
           ORDER OBJECT
        ----------------------------------------- */

        const orderData = {

            orderId:
                orderNumber,

            firebaseOrderId:
                firebaseOrderId,

            customerName:
                customerName,

            mobile:
                customerMobile,

            branch:
                branch,

            orderType:
                orderType,

            tableNumber:
                orderType === "Dine-in"
                    ? tableNumber
                    : "",

            deliveryAddress:
                orderType === "Delivery"
                    ? deliveryAddress
                    : "",

            paymentMethod:
                paymentMethod,

            notes:
                notes,

            items:
                orderItems,

            subtotal:
                checkoutSubtotal,

            deliveryFee:
                checkoutDeliveryFee,

            total:
                checkoutGrandTotal,

            status:
                "Pending",

            source:
                "PAPPRITO WEBSITE",

            createdAt:
                createdAt,

            timestamp:
                timestamp

        };


        console.log(
            "PAPPRITO ORDER DATA:",
            orderData
        );


        /* -----------------------------------------
           SAVE TO FIREBASE
        ----------------------------------------- */

        await orderRef.set(
            orderData
        );


        /* -----------------------------------------
           CLEAR CART
        ----------------------------------------- */

        localStorage.removeItem(
            CHECKOUT_CART_STORAGE
        );


        checkoutCart = [];


        /* -----------------------------------------
           SHOW SUCCESS
        ----------------------------------------- */

        showOrderSuccess(
            orderNumber
        );


        console.log(
            "PAPPRITO ORDER SUCCESS:",
            orderNumber
        );


    } catch (error) {

        console.error(
            "PAPPRITO ORDER ERROR:",
            error
        );


        showToast(
            "Unable to place your order. Please try again.",
            "error"
        );


    } finally {

        isSubmittingOrder = false;


        setSubmitButtonState(
            button,
            false
        );

    }

}


/* =========================================================
   GENERATE ORDER NUMBER
========================================================= */

function generateOrderNumber() {

    const now =
        new Date();


    const year =
        now.getFullYear();


    const month =
        String(
            now.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            now.getDate()
        ).padStart(2, "0");


    /*
        Generate a random 4-digit
        sequence for the public order number.
    */

    const sequence =
        Math.floor(
            1000 +
            Math.random() * 9000
        );


    return `PAP-${year}${month}${day}-${sequence}`;

}


/* =========================================================
   SUCCESS MODAL
========================================================= */

function showOrderSuccess(
    orderNumber
) {

    const modal =
        document.getElementById(
            "orderSuccessModal"
        );


    const orderNumberElement =
        document.getElementById(
            "successOrderNumber"
        );


    if (orderNumberElement) {

        orderNumberElement.textContent =
            orderNumber;

    }


    if (modal) {

        modal.style.display =
            "flex";


        document.body.style.overflow =
            "hidden";

    }

}


/* =========================================================
   SUCCESS MODAL EVENTS
========================================================= */

function initializeSuccessModal() {

    const doneButton =
        document.getElementById(
            "successDoneBtn"
        );


    if (!doneButton) {
        return;
    }


    doneButton.addEventListener(
        "click",
        function () {

            window.location.href =
                "menu.html";

        }
    );

}


/* =========================================================
   SUBMIT BUTTON STATE
========================================================= */

function setSubmitButtonState(
    button,
    loading
) {

    if (!button) {
        return;
    }


    if (loading) {

        button.disabled = true;

        button.innerHTML = `
            <span>
                Placing Order...
            </span>

            <span>⏳</span>
        `;

    } else {

        button.disabled = false;

        button.innerHTML = `
            <span>
                Place Order
            </span>

            <span>→</span>
        `;

    }

}


/* =========================================================
   GET INPUT VALUE
========================================================= */

function getInputValue(
    id
) {

    const element =
        document.getElementById(id);


    if (!element) {
        return "";
    }


    return String(
        element.value || ""
    ).trim();

}


/* =========================================================
   GET SELECTED RADIO VALUE
========================================================= */

function getSelectedValue(
    name
) {

    const selected =
        document.querySelector(
            `input[name="${name}"]:checked`
        );


    return selected
        ? selected.value
        : "";

}


/* =========================================================
   FOCUS ELEMENT
========================================================= */

function focusElement(
    id
) {

    const element =
        document.getElementById(id);


    if (!element) {
        return;
    }


    element.focus();


    element.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* =========================================================
   CURRENCY
========================================================= */

function formatCurrency(
    amount
) {

    const value =
        Number(amount) || 0;


    return "₱" +
        value.toLocaleString(
            "en-PH",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );

}


/* =========================================================
   ESCAPE HTML
   Prevents product data from being
   inserted directly as HTML.
========================================================= */

function escapeHtml(
    value
) {

    return String(value ?? "")
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   TOAST
========================================================= */

let toastTimer = null;


function showToast(
    message,
    type = ""
) {

    const toast =
        document.getElementById(
            "checkoutToast"
        );


    if (!toast) {
        return;
    }


    clearTimeout(
        toastTimer
    );


    toast.textContent =
        message;


    toast.className =
        "checkout-toast show";


    if (type) {

        toast.classList.add(
            type
        );

    }


    toastTimer =
        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            3000
        );

}


/* =========================================================
   DEBUG API
========================================================= */

window.PAPPRITO_CHECKOUT = {

    getCart:
        function () {
            return checkoutCart;
        },

    getSubtotal:
        function () {
            return checkoutSubtotal;
        },

    getTotal:
        function () {
            return checkoutGrandTotal;
        },

    submitOrder:
        submitOrder,

    generateOrderNumber:
        generateOrderNumber

};


console.log(
    "PAPPRITO CHECKOUT: Ready."
);
