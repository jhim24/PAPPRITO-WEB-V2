/* ==========================================================
   PAPPRITO WEB V5
   File        : reservation.js
   Description : Reservation Module
   Version     : 6.0.0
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
           SUBMIT EVENT
        ================================================== */

        bookingForm.addEventListener(
            "submit",
            reserveTable
        );


        /* ==================================================
           FIREBASE CHECK
        ================================================== */

        checkFirebase();

    }
);


/* ==========================================================
   FIREBASE CHECK
========================================================== */

function checkFirebase(){

    console.log(
        "=========================================="
    );

    console.log(
        "🔎 PAPPRITO FIREBASE CHECK"
    );

    console.log(
        "=========================================="
    );


    /* ======================================================
       CHECK FIREBASE SDK
    ====================================================== */

    if(
        typeof firebase ===
        "undefined"
    ){

        console.error(
            "❌ Firebase SDK is not loaded."
        );

        return false;

    }


    console.log(
        "✅ Firebase SDK loaded."
    );


    /* ======================================================
       CHECK FIREBASE APP
    ====================================================== */

    if(
        !firebase.apps ||
        firebase.apps.length === 0
    ){

        console.error(
            "❌ Firebase App is not initialized."
        );

        return false;

    }


    console.log(
        "✅ Firebase App initialized."
    );


    /* ======================================================
       CHECK DATABASE SDK
    ====================================================== */

    if(
        typeof firebase.database !==
        "function"
    ){

        console.error(
            "❌ Firebase Realtime Database SDK is not loaded."
        );

        return false;

    }


    console.log(
        "✅ Firebase Realtime Database SDK loaded."
    );


    /* ======================================================
       SHOW FIREBASE INFORMATION
    ====================================================== */

    try{

        const app =
            firebase.app();


        console.log(
            "🔥 Firebase Project:",
            app.options.projectId
        );


        console.log(
            "🌐 Firebase Database:",
            app.options.databaseURL
        );

    }
    catch(error){

        console.error(
            "❌ Unable to read Firebase configuration:",
            error
        );

        return false;

    }


    /* ======================================================
       CHECK REALTIME CONNECTION
    ====================================================== */

    try{

        const database =
            firebase.database();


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
                        "🟢 PAPPRITO Firebase Database CONNECTED"
                    );

                }
                else{

                    console.warn(
                        "🟡 PAPPRITO Firebase Database OFFLINE"
                    );

                }

            }
        );


        return true;

    }
    catch(error){

        console.error(
            "❌ Firebase connection check failed:",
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
        "📤 PAPPRITO RESERVATION SUBMISSION"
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
       GET FORM VALUES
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


    /*
     * Keep guests as STRING.
     *
     * This is important because:
     *
     * Number("13+") = NaN
     *
     * We want Firebase to store:
     *
     * "1"
     * "2"
     * ...
     * "12"
     * "13+"
     */

    const guests =
        guestsInput
            ? guestsInput.value
            : "";


    const message =
        messageInput
            ? messageInput.value.trim()
            : "";


    /* ======================================================
       BASIC VALIDATION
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
       VALIDATE DATE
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
       FIREBASE VALIDATION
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
            "Reservation system is unavailable. Please refresh the page and try again."
        );


        return;

    }


    if(
        !firebase.apps ||
        firebase.apps.length === 0
    ){

        console.error(
            "❌ Firebase App is not initialized."
        );


        showReservationStatus(
            "error",
            "Reservation system is not connected. Please refresh the page and try again."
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
            "Reservation database is unavailable. Please try again later."
        );


        return;

    }


    /* ======================================================
       DISABLE BUTTON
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


    /* ======================================================
       FIREBASE WRITE
    ====================================================== */

    try{

        const database =
            firebase.database();


        console.log(
            "📡 Firebase Database:",
            firebase.app().options.databaseURL
        );


        /* ==================================================
           CREATE RESERVATION REFERENCE
        ================================================== */

        const reservationRef =
            database
                .ref("reservations")
                .push();


        const reservationId =
            reservationRef.key;


        if(!reservationId){

            throw new Error(
                "Firebase did not generate a reservation ID."
            );

        }


        console.log(
            "🆔 Reservation ID:",
            reservationId
        );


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
                guests,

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
            "📦 Reservation:",
            reservation
        );


        /* ==================================================
           WRITE
        ================================================== */

        console.log(
            "📤 Saving to:",
            "reservations/" + reservationId
        );


        await reservationRef.set(
            reservation
        );


        /* ==================================================
           SUCCESS
        ================================================== */

        console.log(
            "=========================================="
        );

        console.log(
            "✅ RESERVATION SAVED"
        );

        console.log(
            "📍 Firebase Path:",
            "reservations/" + reservationId
        );

        console.log(
            "=========================================="
        );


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
           SCROLL TO STATUS
        ================================================== */

        const statusBox =
            document.getElementById(
                "reservationStatus"
            );


        if(statusBox){

            statusBox.scrollIntoView({

                behavior:
                    "smooth",

                block:
                    "center"

            });

        }

    }
    catch(error){

        console.error(
            "=========================================="
        );

        console.error(
            "❌ RESERVATION SAVE FAILED"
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
            "We could not send your reservation. Please try again.";


        /* ==================================================
           PERMISSION ERROR
        ================================================== */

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
                "Firebase permission was denied. Please check your Realtime Database Rules.";

        }


        /* ==================================================
           NETWORK ERROR
        ================================================== */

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


        /* ==================================================
           OTHER FIREBASE ERROR
        ================================================== */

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
    finally{

        /* ==================================================
           RESTORE BUTTON
        ================================================== */

        if(sendButton){

            sendButton.disabled =
                false;

            sendButton.innerHTML =
                originalButtonHTML;

        }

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


    /* ======================================================
       ACCESSIBILITY
    ====================================================== */

    statusBox.setAttribute(
        "role",
        "alert"
    );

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
