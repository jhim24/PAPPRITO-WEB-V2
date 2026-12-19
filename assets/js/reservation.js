/* ==========================================================
   PAPPRITO WEB V5
   File        : reservation.js
   Description : Reservation Module
   Version     : 5.2.0
========================================================== */


/* ==========================================================
   DOM READY
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function(){

        const bookingForm =
            document.getElementById(
                "bookingForm"
            );


        if(!bookingForm){

            console.error(
                "❌ PAPPRITO: bookingForm not found."
            );

            return;

        }


        console.log(
            "✅ PAPPRITO Reservation Form Loaded"
        );


        /* ==================================================
           SET MINIMUM DATE
        ================================================== */

        setMinimumReservationDate();


        /* ==================================================
           FORM SUBMIT
        ================================================== */

        bookingForm.addEventListener(
            "submit",
            reserveTable
        );


        /* ==================================================
           CHECK FIREBASE
        ================================================== */

        checkFirebaseConnection();

    }
);


/* ==========================================================
   CHECK FIREBASE CONNECTION
========================================================== */

function checkFirebaseConnection(){

    console.log(
        "=========================================="
    );

    console.log(
        "🔎 PAPPRITO FIREBASE CHECK"
    );

    console.log(
        "=========================================="
    );


    /*
     * Check Firebase SDK
     */

    if(
        typeof firebase ===
        "undefined"
    ){

        console.error(
            "❌ Firebase SDK is NOT loaded."
        );

        return false;

    }


    console.log(
        "✅ Firebase SDK loaded."
    );


    /*
     * Check Firebase App
     */

    if(
        !firebase.apps ||
        firebase.apps.length === 0
    ){

        console.error(
            "❌ Firebase App is NOT initialized."
        );

        return false;

    }


    console.log(
        "✅ Firebase App initialized."
    );


    /*
     * Display Firebase configuration
     */

    try{

        const app =
            firebase.app();


        console.log(
            "🔥 Firebase Project:",
            app.options.projectId
        );


        console.log(
            "🌐 Firebase Database URL:",
            app.options.databaseURL
        );


    }catch(error){

        console.error(
            "❌ Could not read Firebase App:",
            error
        );

        return false;

    }


    /*
     * Check Realtime Database SDK
     */

    if(
        typeof firebase.database !==
        "function"
    ){

        console.error(
            "❌ Firebase Realtime Database SDK is NOT loaded."
        );

        return false;

    }


    console.log(
        "✅ Firebase Realtime Database SDK loaded."
    );


    /*
     * Get database
     */

    try{

        const database =
            firebase.database();


        console.log(
            "✅ Firebase Database object created."
        );


        /*
         * Check actual connection status
         */

        const connectedRef =
            database.ref(
                ".info/connected"
            );


        connectedRef.on(
            "value",
            function(snapshot){

                if(
                    snapshot.val() ===
                    true
                ){

                    console.log(
                        "🟢 Firebase Realtime Database CONNECTED"
                    );

                }
                else{

                    console.warn(
                        "🟡 Firebase Realtime Database is OFFLINE."
                    );

                }

            }
        );


        return true;

    }catch(error){

        console.error(
            "❌ Firebase Database error:",
            error
        );

        return false;

    }

}


/* ==========================================================
   SET MINIMUM RESERVATION DATE
========================================================== */

function setMinimumReservationDate(){

    const dateInput =
        document.getElementById(
            "date"
        );


    if(!dateInput){

        return;

    }


    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            today.getDate()
        ).padStart(
            2,
            "0"
        );


    dateInput.min =
        `${year}-${month}-${day}`;

}


/* ==========================================================
   RESERVE TABLE
========================================================== */

async function reserveTable(e){

    e.preventDefault();


    console.log(
        "=========================================="
    );

    console.log(
        "📤 PAPPRITO RESERVATION SUBMIT"
    );

    console.log(
        "=========================================="
    );


    /* ======================================================
       ELEMENTS
    ====================================================== */

    const bookingForm =
        document.getElementById(
            "bookingForm"
        );


    const sendButton =
        document.getElementById(
            "sendReservationBtn"
        );


    const statusBox =
        document.getElementById(
            "reservationStatus"
        );


    const fullnameInput =
        document.getElementById(
            "fullname"
        );


    const mobileInput =
        document.getElementById(
            "mobile"
        );


    const emailInput =
        document.getElementById(
            "email"
        );


    const branchInput =
        document.getElementById(
            "branch"
        );


    const dateInput =
        document.getElementById(
            "date"
        );


    const timeInput =
        document.getElementById(
            "time"
        );


    const guestsInput =
        document.getElementById(
            "guests"
        );


    const messageInput =
        document.getElementById(
            "message"
        );


    const agreeInput =
        document.getElementById(
            "reservationAgree"
        );


    /* ======================================================
       GET VALUES
    ====================================================== */

    const fullname =
        fullnameInput
            ? fullnameInput.value.trim()
            : "";


    const mobile =
        mobileInput
            ? mobileInput.value.trim()
            : "";


    const email =
        emailInput
            ? emailInput.value.trim()
            : "";


    const branch =
        branchInput
            ? branchInput.value
            : "";


    const date =
        dateInput
            ? dateInput.value
            : "";


    const time =
        timeInput
            ? timeInput.value
            : "";


    const guests =
        guestsInput
            ? guestsInput.value
            : "";


    const message =
        messageInput
            ? messageInput.value.trim()
            : "";


    /* ======================================================
       VALIDATION
    ====================================================== */

    if(fullname === ""){

        showReservationStatus(
            "error",
            "Please enter your full name."
        );

        fullnameInput?.focus();

        return;

    }


    if(mobile === ""){

        showReservationStatus(
            "error",
            "Please enter your mobile number."
        );

        mobileInput?.focus();

        return;

    }


    if(branch === ""){

        showReservationStatus(
            "error",
            "Please select a branch."
        );

        branchInput?.focus();

        return;

    }


    if(date === ""){

        showReservationStatus(
            "error",
            "Please select your reservation date."
        );

        dateInput?.focus();

        return;

    }


    if(time === ""){

        showReservationStatus(
            "error",
            "Please select your reservation time."
        );

        timeInput?.focus();

        return;

    }


    if(guests === ""){

        showReservationStatus(
            "error",
            "Please select the number of guests."
        );

        guestsInput?.focus();

        return;

    }


    if(
        agreeInput &&
        !agreeInput.checked
    ){

        showReservationStatus(
            "error",
            "Please confirm that the reservation information is correct."
        );

        agreeInput.focus();

        return;

    }


    /* ======================================================
       CHECK DATE
    ====================================================== */

    const selectedDate =
        new Date(
            `${date}T00:00:00`
        );


    const today =
        new Date();


    today.setHours(
        0,
        0,
        0,
        0
    );


    if(
        Number.isNaN(
            selectedDate.getTime()
        )
    ){

        showReservationStatus(
            "error",
            "Please select a valid reservation date."
        );

        dateInput?.focus();

        return;

    }


    if(selectedDate < today){

        showReservationStatus(
            "error",
            "Please select today or a future reservation date."
        );

        dateInput?.focus();

        return;

    }


    /* ======================================================
       FIREBASE CHECK
    ====================================================== */

    if(
        typeof firebase ===
        "undefined"
    ){

        console.error(
            "❌ Firebase SDK is missing."
        );


        showReservationStatus(
            "error",
            "Firebase could not be loaded. Please refresh the page and try again."
        );


        return;

    }


    if(
        !firebase.apps ||
        firebase.apps.length === 0
    ){

        console.error(
            "❌ Firebase has not been initialized."
        );


        showReservationStatus(
            "error",
            "Firebase is not initialized. Please refresh the page and try again."
        );


        return;

    }


    if(
        typeof firebase.database !==
        "function"
    ){

        console.error(
            "❌ Firebase Realtime Database SDK is missing."
        );


        showReservationStatus(
            "error",
            "Firebase Realtime Database is not available."
        );


        return;

    }


    /* ======================================================
       BUTTON LOADING
    ====================================================== */

    const originalButtonHTML =
        sendButton
            ? sendButton.innerHTML
            : "";


    if(sendButton){

        sendButton.disabled =
            true;


        sendButton.innerHTML = `

            <i class="fa-solid fa-spinner fa-spin"></i>

            <span>
                Sending Reservation...
            </span>

        `;

    }


    try{

        /* ==================================================
           DATABASE
        ================================================== */

        const database =
            firebase.database();


        console.log(
            "📡 Database URL:",
            firebase.app().options.databaseURL
        );


        /* ==================================================
           RESERVATION REFERENCE
        ================================================== */

        const reservationRef =
            database
                .ref("reservations")
                .push();


        const reservationId =
            reservationRef.key;


        console.log(
            "🆔 Reservation ID:",
            reservationId
        );


        if(!reservationId){

            throw new Error(
                "Firebase did not generate a reservation ID."
            );

        }


        /* ==================================================
           RESERVATION DATA
        ================================================== */

        const reservation = {

            reservationId:
                reservationId,

            fullname:
                fullname,

            mobile:
                mobile,

            email:
                email,

            branch:
                branch,

            date:
                date,

            time:
                time,

            guests:
                Number(guests),

            message:
                message,

            status:
                "Pending",

            createdAt:
                new Date()
                    .toISOString(),

            timestamp:
                firebase
                    .database
                    .ServerValue
                    .TIMESTAMP

        };


        console.log(
            "📦 Reservation data:",
            reservation
        );


        /* ==================================================
           WRITE TO FIREBASE
        ================================================== */

        console.log(
            "📤 Writing to:",
            "reservations/" + reservationId
        );


        await reservationRef.set(
            reservation
        );


        console.log(
            "=========================================="
        );

        console.log(
            "✅ RESERVATION SAVED SUCCESSFULLY"
        );

        console.log(
            "=========================================="
        );


        /* ==================================================
           SUCCESS
        ================================================== */

        showReservationStatus(
            "success",
            `
            <strong>Reservation Request Sent!</strong><br>
            Thank you, ${escapeHTML(fullname)}.
            Your reservation request has been received.
            Our staff will contact you to confirm your booking.
            `
        );


        /* ==================================================
           RESET FORM
        ================================================== */

        bookingForm.reset();


        setMinimumReservationDate();


        /* ==================================================
           SCROLL STATUS
        ================================================== */

        if(statusBox){

            statusBox.scrollIntoView({

                behavior:
                    "smooth",

                block:
                    "center"

            });

        }


    }catch(error){

        console.error(
            "=========================================="
        );

        console.error(
            "❌ RESERVATION FIREBASE ERROR"
        );

        console.error(
            error
        );

        console.error(
            "Error code:",
            error?.code
        );

        console.error(
            "Error message:",
            error?.message
        );

        console.error(
            "=========================================="
        );


        let errorMessage =
            "We could not send your reservation.";


        if(
            error &&
            (
                error.code ===
                "PERMISSION_DENIED" ||
                error.code ===
                "permission-denied"
            )
        ){

            errorMessage =
                "Firebase permission was denied. Please check the Realtime Database Rules.";

        }


        else if(
            error &&
            (
                error.code ===
                "NETWORK_ERROR" ||
                error.code ===
                "network-error"
            )
        ){

            errorMessage =
                "Network connection problem. Please check your internet connection.";

        }


        else if(
            error &&
            error.message
        ){

            errorMessage =
                "Firebase Error: " +
                escapeHTML(
                    error.message
                );

        }


        showReservationStatus(
            "error",
            errorMessage
        );

    }


    /* ======================================================
       RESTORE BUTTON
    ====================================================== */

    if(sendButton){

        sendButton.disabled =
            false;

        sendButton.innerHTML =
            originalButtonHTML;

    }

}


/* ==========================================================
   SHOW RESERVATION STATUS
========================================================== */

function showReservationStatus(
    type,
    message
){

    const statusBox =
        document.getElementById(
            "reservationStatus"
        );


    if(!statusBox){

        alert(
            message.replace(
                /<[^>]*>/g,
                ""
            )
        );

        return;

    }


    statusBox.className =
        "reservation-status " +
        type;


    statusBox.innerHTML =
        message;


    statusBox.style.display =
        "block";

}


/* ==========================================================
   ESCAPE HTML
========================================================== */

function escapeHTML(value){

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value;


    return div.innerHTML;

}


/* ==========================================================
   END RESERVATION MODULE
========================================================== */
