"use strict";

/*
|--------------------------------------------------------------------------
| PAPPRITO CHECKOUT SYSTEM
|--------------------------------------------------------------------------
| Firebase configuration is loaded from:
| ../firebase/firebase-config.js
|
| checkout.html must load:
| 1. Firebase App
| 2. Firebase Realtime Database
| 3. firebase-config.js
| 4. checkout.js
|--------------------------------------------------------------------------
*/

const CHECKOUT_CART_KEY = "pappritoMenuCart";
const DEFAULT_PRODUCT_IMAGE = "../assets/images/no-product.png";
const DELIVERY_FEE = 0;

let checkoutCart = [];
let checkoutInitialized = false;


/*
|--------------------------------------------------------------------------
| DATABASE
|--------------------------------------------------------------------------
*/

function getCheckoutDatabase() {
    if (typeof firebase === "undefined") {
        throw new Error("Firebase SDK is not loaded.");
    }

    if (
        typeof db === "undefined" ||
        !db ||
        typeof db.ref !== "function"
    ) {
        throw new Error(
            "Firebase database 'db' is not available. Please check firebase-config.js."
        );
    }

    return db;
}


/*
|--------------------------------------------------------------------------
| INITIALIZE
|--------------------------------------------------------------------------
*/

document.addEventListener("DOMContentLoaded", function () {

    if (checkoutInitialized) {
        return;
    }

    checkoutInitialized = true;

    try {
        loadCheckoutCart();
        initializeCheckout();
    } catch (error) {
        console.error("PAPPRITO CHECKOUT INITIALIZATION ERROR:", error);
        showCheckoutToast(
            "Unable to load checkout. Please refresh the page.",
            "error"
        );
    }

});


/*
|--------------------------------------------------------------------------
| LOAD CART
|--------------------------------------------------------------------------
*/

function loadCheckoutCart() {

    try {

        const savedCart = localStorage.getItem(CHECKOUT_CART_KEY);

        if (!savedCart) {
            checkoutCart = [];
        } else {

            const parsedCart = JSON.parse(savedCart);

            checkoutCart = Array.isArray(parsedCart)
                ? parsedCart
                : [];

        }

    } catch (error) {

        console.error(
            "PAPPRITO CHECKOUT CART LOAD ERROR:",
            error
        );

        checkoutCart = [];

    }

    renderCheckoutItems();
    updateCheckoutSummary();
}


/*
|--------------------------------------------------------------------------
| SAVE CART
|--------------------------------------------------------------------------
*/

function saveCheckoutCart() {

    try {

        localStorage.setItem(
            CHECKOUT_CART_KEY,
            JSON.stringify(checkoutCart)
        );

    } catch (error) {

        console.error(
            "PAPPRITO CHECKOUT CART SAVE ERROR:",
            error
        );

    }

}


/*
|--------------------------------------------------------------------------
| RENDER CHECKOUT ITEMS
|--------------------------------------------------------------------------
*/

function renderCheckoutItems() {

    const container =
        document.getElementById("checkoutItems");

    const emptyMessage =
        document.getElementById("checkoutEmpty");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (!checkoutCart.length) {

        if (emptyMessage) {
            emptyMessage.style.display = "block";
        }

        container.innerHTML = `
            <div class="checkout-empty-state">
                <div class="checkout-empty-icon">
                    🛒
                </div>

                <h3>Your cart is empty</h3>

                <p>
                    Please add some delicious food before checking out.
                </p>

                <a href="menu.html" class="checkout-back-menu">
                    Back to Menu
                </a>
            </div>
        `;

        return;
    }

    if (emptyMessage) {
        emptyMessage.style.display = "none";
    }

    checkoutCart.forEach(function (item, index) {

        const quantity = getItemQuantity(item);

        const price = getItemPrice(item);

        const itemTotal = price * quantity;

        const image =
            item.image ||
            item.imageUrl ||
            item.photo ||
            DEFAULT_PRODUCT_IMAGE;

        const name =
            item.name ||
            item.productName ||
            "Product";

        const category =
            item.category ||
            "";

        const itemElement =
            document.createElement("div");

        itemElement.className =
            "checkout-item";

        itemElement.innerHTML = `
            <div class="checkout-item-image">
                <img
                    src="${escapeHtml(image)}"
                    alt="${escapeHtml(name)}"
                    onerror="this.src='${DEFAULT_PRODUCT_IMAGE}'"
                >
            </div>

            <div class="checkout-item-info">

                <div class="checkout-item-category">
                    ${escapeHtml(category)}
                </div>

                <h4 class="checkout-item-name">
                    ${escapeHtml(name)}
                </h4>

                <div class="checkout-item-price">
                    QAR ${formatMoney(price)}
                </div>

                <div class="checkout-item-controls">

                    <button
                        type="button"
                        class="checkout-qty-btn"
                        onclick="decreaseCheckoutItem(${index})"
                        aria-label="Decrease quantity"
                    >
                        −
                    </button>

                    <span class="checkout-item-qty">
                        ${quantity}
                    </span>

                    <button
                        type="button"
                        class="checkout-qty-btn"
                        onclick="increaseCheckoutItem(${index})"
                        aria-label="Increase quantity"
                    >
                        +
                    </button>

                    <button
                        type="button"
                        class="checkout-remove-btn"
                        onclick="removeCheckoutItem(${index})"
                    >
                        Remove
                    </button>

                </div>

            </div>

            <div class="checkout-item-total">
                QAR ${formatMoney(itemTotal)}
            </div>
        `;

        container.appendChild(itemElement);

    });

}


/*
|--------------------------------------------------------------------------
| ITEM QUANTITY
|--------------------------------------------------------------------------
*/

function getItemQuantity(item) {

    const quantity =
        Number(
            item.quantity ??
            item.qty ??
            1
        );

    return quantity > 0
        ? quantity
        : 1;
}


/*
|--------------------------------------------------------------------------
| ITEM PRICE
|--------------------------------------------------------------------------
*/

function getItemPrice(item) {

    const price =
        Number(
            item.price ??
            item.unitPrice ??
            item.amount ??
            0
        );

    return Number.isFinite(price)
        ? price
        : 0;
}


/*
|--------------------------------------------------------------------------
| INCREASE ITEM
|--------------------------------------------------------------------------
*/

function increaseCheckoutItem(index) {

    if (!checkoutCart[index]) {
        return;
    }

    const currentQuantity =
        getItemQuantity(checkoutCart[index]);

    checkoutCart[index].quantity =
        currentQuantity + 1;

    saveCheckoutCart();

    renderCheckoutItems();
    updateCheckoutSummary();

}


/*
|--------------------------------------------------------------------------
| DECREASE ITEM
|--------------------------------------------------------------------------
*/

function decreaseCheckoutItem(index) {

    if (!checkoutCart[index]) {
        return;
    }

    const currentQuantity =
        getItemQuantity(checkoutCart[index]);

    if (currentQuantity <= 1) {

        removeCheckoutItem(index);

        return;
    }

    checkoutCart[index].quantity =
        currentQuantity - 1;

    saveCheckoutCart();

    renderCheckoutItems();
    updateCheckoutSummary();

}


/*
|--------------------------------------------------------------------------
| REMOVE ITEM
|--------------------------------------------------------------------------
*/

function removeCheckoutItem(index) {

    if (!checkoutCart[index]) {
        return;
    }

    checkoutCart.splice(index, 1);

    saveCheckoutCart();

    renderCheckoutItems();
    updateCheckoutSummary();

    showCheckoutToast(
        "Item removed from cart.",
        "success"
    );

}


/*
|--------------------------------------------------------------------------
| UPDATE SUMMARY
|--------------------------------------------------------------------------
*/

function updateCheckoutSummary() {

    let subtotal = 0;
    let itemCount = 0;

    checkoutCart.forEach(function (item) {

        const quantity =
            getItemQuantity(item);

        const price =
            getItemPrice(item);

        subtotal += price * quantity;

        itemCount += quantity;

    });

    const deliveryFee =
        DELIVERY_FEE;

    const grandTotal =
        subtotal + deliveryFee;


    const itemCountElement =
        document.getElementById("summaryItemCount");

    const subtotalElement =
        document.getElementById("checkoutSubtotal");

    const deliveryElement =
        document.getElementById("checkoutDelivery");

    const grandTotalElement =
        document.getElementById("checkoutGrandTotal");


    if (itemCountElement) {

        itemCountElement.textContent =
            itemCount;

    }


    if (subtotalElement) {

        subtotalElement.textContent =
            "QAR " + formatMoney(subtotal);

    }


    if (deliveryElement) {

        deliveryElement.textContent =
            "QAR " + formatMoney(deliveryFee);

    }


    if (grandTotalElement) {

        grandTotalElement.textContent =
            "QAR " + formatMoney(grandTotal);

    }

}


/*
|--------------------------------------------------------------------------
| INITIALIZE CHECKOUT
|--------------------------------------------------------------------------
*/

function initializeCheckout() {

    initializeOrderType();

    initializePaymentMethod();

    initializePlaceOrder();

    initializeBackToMenu();

    updateConditionalFields();

}


/*
|--------------------------------------------------------------------------
| ORDER TYPE
|--------------------------------------------------------------------------
*/

function initializeOrderType() {

    const orderTypeInputs =
        document.querySelectorAll(
            'input[name="orderType"]'
        );

    orderTypeInputs.forEach(function (input) {

        input.addEventListener(
            "change",
            updateConditionalFields
        );

    });

}


/*
|--------------------------------------------------------------------------
| PAYMENT METHOD
|--------------------------------------------------------------------------
*/

function initializePaymentMethod() {

    const paymentInputs =
        document.querySelectorAll(
            'input[name="paymentMethod"]'
        );

    paymentInputs.forEach(function (input) {

        input.addEventListener(
            "change",
            function () {

                console.log(
                    "Payment method:",
                    input.value
                );

            }
        );

    });

}


/*
|--------------------------------------------------------------------------
| CONDITIONAL FIELDS
|--------------------------------------------------------------------------
*/

function updateConditionalFields() {

    const selectedOrderType =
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

    const tableInput =
        document.getElementById(
            "tableNumber"
        );

    const deliveryInput =
        document.getElementById(
            "deliveryAddress"
        );


    if (!selectedOrderType) {

        if (tableWrapper) {
            tableWrapper.style.display = "none";
        }

        if (deliveryWrapper) {
            deliveryWrapper.style.display = "none";
        }

        return;
    }


    const orderType =
        selectedOrderType.value
            .toLowerCase();


    /*
    |--------------------------------------------------------------------------
    | DINE-IN
    |--------------------------------------------------------------------------
    */

    if (orderType === "dine-in") {

        if (tableWrapper) {
            tableWrapper.style.display = "block";
        }

        if (deliveryWrapper) {
            deliveryWrapper.style.display = "none";
        }

        if (tableInput) {
            tableInput.required = true;
        }

        if (deliveryInput) {
            deliveryInput.required = false;
        }

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | DELIVERY
    |--------------------------------------------------------------------------
    */

    if (orderType === "delivery") {

        if (tableWrapper) {
            tableWrapper.style.display = "none";
        }

        if (deliveryWrapper) {
            deliveryWrapper.style.display = "block";
        }

        if (tableInput) {
            tableInput.required = false;
        }

        if (deliveryInput) {
            deliveryInput.required = true;
        }

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | TAKEOUT
    |--------------------------------------------------------------------------
    */

    if (tableWrapper) {
        tableWrapper.style.display = "none";
    }

    if (deliveryWrapper) {
        deliveryWrapper.style.display = "none";
    }

    if (tableInput) {
        tableInput.required = false;
    }

    if (deliveryInput) {
        deliveryInput.required = false;
    }

}


/*
|--------------------------------------------------------------------------
| PLACE ORDER BUTTON
|--------------------------------------------------------------------------
*/

function initializePlaceOrder() {

    const button =
        document.getElementById(
            "placeOrderBtn"
        );

    if (!button) {
        return;
    }

    /*
     * Using onclick instead of addEventListener
     * prevents duplicate handlers if this function
     * gets called more than once.
     */

    button.onclick = submitOrder;

}


/*
|--------------------------------------------------------------------------
| SUBMIT ORDER
|--------------------------------------------------------------------------
*/

async function submitOrder(event) {

    if (event) {
        event.preventDefault();
    }


    /*
    |--------------------------------------------------------------------------
    | CART CHECK
    |--------------------------------------------------------------------------
    */

    if (!checkoutCart.length) {

        showCheckoutToast(
            "Your cart is empty.",
            "error"
        );

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | GET DATABASE
    |--------------------------------------------------------------------------
    */

    let database;

    try {

        database =
            getCheckoutDatabase();

    } catch (error) {

        console.error(
            "PAPPRITO FIREBASE ERROR:",
            error
        );

        showCheckoutToast(
            "Firebase is not ready. Please refresh the page.",
            "error"
        );

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | GET CUSTOMER DATA
    |--------------------------------------------------------------------------
    */

    const customerName =
        getInputValue("customerName");

    const mobile =
        getInputValue("customerMobile");

    const branch =
        getInputValue("customerBranch");


    /*
    |--------------------------------------------------------------------------
    | GET ORDER TYPE
    |--------------------------------------------------------------------------
    */

    const selectedOrderType =
        document.querySelector(
            'input[name="orderType"]:checked'
        );

    const orderType =
        selectedOrderType
            ? selectedOrderType.value
            : "";


    /*
    |--------------------------------------------------------------------------
    | GET TABLE
    |--------------------------------------------------------------------------
    */

    const tableNumber =
        getInputValue("tableNumber");


    /*
    |--------------------------------------------------------------------------
    | GET DELIVERY ADDRESS
    |--------------------------------------------------------------------------
    */

    const deliveryAddress =
        getInputValue("deliveryAddress");


    /*
    |--------------------------------------------------------------------------
    | GET PAYMENT
    |--------------------------------------------------------------------------
    */

    const selectedPayment =
        document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

    const paymentMethod =
        selectedPayment
            ? selectedPayment.value
            : "";


    /*
    |--------------------------------------------------------------------------
    | GET NOTES
    |--------------------------------------------------------------------------
    */

    const notes =
        getInputValue("orderNotes");


    /*
    |--------------------------------------------------------------------------
    | VALIDATION
    |--------------------------------------------------------------------------
    */

    if (!customerName) {

        showCheckoutToast(
            "Please enter your name.",
            "error"
        );

        focusElement("customerName");

        return;
    }


    if (!mobile) {

        showCheckoutToast(
            "Please enter your mobile number.",
            "error"
        );

        focusElement("customerMobile");

        return;
    }


    if (!branch) {

        showCheckoutToast(
            "Please select your branch.",
            "error"
        );

        focusElement("customerBranch");

        return;
    }


    if (!orderType) {

        showCheckoutToast(
            "Please select your order type.",
            "error"
        );

        return;
    }


    if (
        orderType.toLowerCase() === "dine-in" &&
        !tableNumber
    ) {

        showCheckoutToast(
            "Please enter your table number.",
            "error"
        );

        focusElement("tableNumber");

        return;
    }


    if (
        orderType.toLowerCase() === "delivery" &&
        !deliveryAddress
    ) {

        showCheckoutToast(
            "Please enter your delivery address.",
            "error"
        );

        focusElement("deliveryAddress");

        return;
    }


    if (!paymentMethod) {

        showCheckoutToast(
            "Please select your payment method.",
            "error"
        );

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | CALCULATE TOTALS
    |--------------------------------------------------------------------------
    */

    let subtotal = 0;

    const items =
        checkoutCart.map(function (item) {

            const quantity =
                getItemQuantity(item);

            const price =
                getItemPrice(item);

            const itemTotal =
                price * quantity;

            subtotal += itemTotal;

            return {

                productId:
                    item.productId ||
                    item.id ||
                    "",

                id:
                    item.id ||
                    item.productId ||
                    "",

                name:
                    item.name ||
                    item.productName ||
                    "Product",

                productName:
                    item.productName ||
                    item.name ||
                    "Product",

                category:
                    item.category ||
                    "",

                image:
                    item.image ||
                    item.imageUrl ||
                    item.photo ||
                    DEFAULT_PRODUCT_IMAGE,

                price: price,

                unitPrice: price,

                quantity: quantity,

                qty: quantity,

                total: itemTotal

            };

        });


    const deliveryFee =
        DELIVERY_FEE;

    const total =
        subtotal + deliveryFee;


    /*
    |--------------------------------------------------------------------------
    | ORDER NUMBER
    |--------------------------------------------------------------------------
    */

    const orderId =
        generateOrderNumber();


    /*
    |--------------------------------------------------------------------------
    | TIMESTAMP
    |--------------------------------------------------------------------------
    */

    const createdAt =
        new Date().toISOString();


    /*
    |--------------------------------------------------------------------------
    | ORDER OBJECT
    |--------------------------------------------------------------------------
    */

    const orderData = {

        orderId: orderId,

        firebaseOrderId: "",

        customerName: customerName,

        mobile: mobile,

        branch: branch,

        orderType: orderType,

        tableNumber:
            orderType.toLowerCase() === "dine-in"
                ? tableNumber
                : "",

        deliveryAddress:
            orderType.toLowerCase() === "delivery"
                ? deliveryAddress
                : "",

        paymentMethod: paymentMethod,

        notes: notes,

        items: items,

        subtotal: subtotal,

        deliveryFee: deliveryFee,

        total: total,

        status: "Pending",

        source: "PAPPRITO WEBSITE",

        createdAt: createdAt,

        timestamp:
            firebase.database.ServerValue.TIMESTAMP

    };


    /*
    |--------------------------------------------------------------------------
    | DISABLE BUTTON
    |--------------------------------------------------------------------------
    */

    const button =
        document.getElementById(
            "placeOrderBtn"
        );

    const originalButtonText =
        button
            ? button.innerHTML
            : "Place Order";


    if (button) {

        button.disabled = true;

        button.innerHTML =
            "Processing...";

    }


    /*
    |--------------------------------------------------------------------------
    | SAVE TO FIREBASE
    |--------------------------------------------------------------------------
    */

    try {

        console.log(
            "PAPPRITO ORDER DATA:",
            orderData
        );


        const orderReference =
            database
                .ref("orders")
                .push();


        orderData.firebaseOrderId =
            orderReference.key;


        await orderReference.set(
            orderData
        );


        console.log(
            "PAPPRITO ORDER SAVED:",
            orderReference.key
        );


        /*
        |--------------------------------------------------------------------------
        | CLEAR CART
        |--------------------------------------------------------------------------
        */

        checkoutCart = [];

        localStorage.removeItem(
            CHECKOUT_CART_KEY
        );


        /*
        |--------------------------------------------------------------------------
        | UPDATE UI
        |--------------------------------------------------------------------------
        */

        renderCheckoutItems();

        updateCheckoutSummary();


        /*
        |--------------------------------------------------------------------------
        | SHOW SUCCESS
        |--------------------------------------------------------------------------
        */

        showOrderSuccess(
            orderId
        );


    } catch (error) {

        console.error(
            "PAPPRITO ORDER SUBMISSION ERROR:",
            error
        );


        let message =
            "Unable to place your order. Please try again.";


        if (
            error &&
            error.message
        ) {

            console.error(
                "Firebase error message:",
                error.message
            );

        }


        showCheckoutToast(
            message,
            "error"
        );


        /*
        |--------------------------------------------------------------------------
        | RESTORE BUTTON
        |--------------------------------------------------------------------------
        */

        if (button) {

            button.disabled = false;

            button.innerHTML =
                originalButtonText;

        }

    }

}


/*
|--------------------------------------------------------------------------
| GENERATE ORDER NUMBER
|--------------------------------------------------------------------------
*/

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


    const randomNumber =
        Math.floor(
            1000 +
            Math.random() * 9000
        );


    return (
        "PAP-" +
        year +
        month +
        day +
        "-" +
        randomNumber
    );

}


/*
|--------------------------------------------------------------------------
| SUCCESS MODAL
|--------------------------------------------------------------------------
*/

function showOrderSuccess(orderId) {

    const modal =
        document.getElementById(
            "orderSuccessModal"
        );

    const orderNumber =
        document.getElementById(
            "successOrderNumber"
        );


    if (orderNumber) {

        orderNumber.textContent =
            orderId;

    }


    if (modal) {

        modal.classList.add(
            "show"
        );

        modal.style.display =
            "flex";

    } else {

        showCheckoutToast(
            "Order placed successfully: " +
            orderId,
            "success"
        );

    }


    initializeSuccessButton();

}


/*
|--------------------------------------------------------------------------
| SUCCESS BUTTON
|--------------------------------------------------------------------------
*/

function initializeSuccessButton() {

    const button =
        document.getElementById(
            "successDoneBtn"
        );


    if (!button) {
        return;
    }


    button.onclick =
        function () {

            window.location.href =
                "menu.html";

        };

}


/*
|--------------------------------------------------------------------------
| BACK TO MENU
|--------------------------------------------------------------------------
*/

function initializeBackToMenu() {

    const links =
        document.querySelectorAll(
            '[data-back-to-menu]'
        );


    links.forEach(function (link) {

        link.addEventListener(
            "click",
            function () {

                window.location.href =
                    "menu.html";

            }
        );

    });

}


/*
|--------------------------------------------------------------------------
| GET INPUT VALUE
|--------------------------------------------------------------------------
*/

function getInputValue(id) {

    const element =
        document.getElementById(id);


    if (!element) {
        return "";
    }


    return String(
        element.value || ""
    ).trim();

}


/*
|--------------------------------------------------------------------------
| FOCUS ELEMENT
|--------------------------------------------------------------------------
*/

function focusElement(id) {

    const element =
        document.getElementById(id);


    if (element) {

        element.focus();

    }

}


/*
|--------------------------------------------------------------------------
| MONEY FORMAT
|--------------------------------------------------------------------------
*/

function formatMoney(amount) {

    const number =
        Number(amount) || 0;


    return number.toFixed(2);

}


/*
|--------------------------------------------------------------------------
| ESCAPE HTML
|--------------------------------------------------------------------------
*/

function escapeHtml(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/*
|--------------------------------------------------------------------------
| TOAST
|--------------------------------------------------------------------------
*/

function showCheckoutToast(
    message,
    type = "success"
) {

    const toast =
        document.getElementById(
            "checkoutToast"
        );


    if (!toast) {

        console.log(
            "CHECKOUT TOAST:",
            message
        );

        return;

    }


    toast.textContent =
        message;


    toast.className =
        "checkout-toast " +
        type;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        window.checkoutToastTimer
    );


    window.checkoutToastTimer =
        setTimeout(
            function () {

                toast.classList.remove(
                    "show"
                );

            },
            3000
        );

}


/*
|--------------------------------------------------------------------------
| GLOBAL FUNCTIONS
|--------------------------------------------------------------------------
| These are exposed so inline HTML buttons such as
| onclick="increaseCheckoutItem(0)" can use them.
|--------------------------------------------------------------------------
*/

window.increaseCheckoutItem =
    increaseCheckoutItem;

window.decreaseCheckoutItem =
    decreaseCheckoutItem;

window.removeCheckoutItem =
    removeCheckoutItem;

window.submitOrder =
    submitOrder;

"checkout.html" — siguraduhin na GANITO ang script order

Huwag maglagay ulit ng Firebase config sa "checkout.js". Dapat ang dulo ng "checkout.html" ay ganito:

<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js"></script>

<script src="../firebase/firebase-config.js"></script>

<script src="../assets/js/checkout.js"></script>

At ang "firebase-config.js" naman ay dapat may exactly itong Firebase config:

const firebaseConfig = {
    apiKey: "AIzaSyAV9T5w_1azmPHIJcZpraXP06ITt7jHeuA",
    authDomain: "papprito-orders.firebaseapp.com",
    databaseURL: "https://papprito-orders-default-rtdb.firebaseio.com",
    projectId: "papprito-orders",
    storageBucket: "papprito-orders.firebasestorage.app",
    messagingSenderId: "831941801424",
    appId: "1:831941801424:web:40a99cdfb312dac2d275d5"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = firebase.database();

Important: Sa bagong "checkout.js", wala nang "firebaseConfig" at wala nang "const db = firebase.database();" para maiwasan ang duplicate declaration error.

Ang flow ngayon ay:

Menu → Add to Cart → Checkout → Place Order → Firebase "/orders" → Receiving Orders/HRIS.
