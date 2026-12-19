/* ==========================================================
   PAPPRITO WEB V5
   File        : reservation.js
   Description : Reservation Module
   Version     : 5.1.0
========================================================== */


/* ==========================================================
   PAPPRITO FIREBASE CONFIG
========================================================== */

const PAPPRITO_FIREBASE_CONFIG = {

    apiKey:
        "AIzaSyAV9T5w_1azmPHIJcZpraXP06ITt7jHEuA",

    authDomain:
        "papprito-orders.firebaseapp.com",

    databaseURL:
        "https://papprito-orders-default-rtdb.firebaseio.com",

    projectId:
        "papprito-orders",

    storageBucket:
        "papprito-orders.firebasestorage.app",

    messagingSenderId:
        "831941801424",

    appId:
        "1:831941801424:web:40a99cdfb312dac2d275d5"

};


/* ==========================================================
   FIREBASE SDK LOADER
========================================================== */

function loadFirebaseScript(src){

    return new Promise(
        function(resolve, reject){

            const existingScript =
                document.querySelector(
                    `script[src="${src}"]`
                );


            if(existingScript){

                /*
                 * Firebase is already available.
                 */

                if(
                    typeof firebase !==
                    "undefined"
                ){

                    resolve();

                    return;

                }


                /*
                 * Wait if the existing script
                 * is still loading.
                 */

                existingScript.addEventListener(
                    "load",
                    function(){

                        resolve();

                    },
                    {
                        once: true
                    }
                );


                existingScript.addEventListener(
                    "error",
                    function(){

                        reject(
                            new Error(
                                "Unable to load Firebase SDK."
                            )
                        );

                    },
                    {
                        once: true
                    }
                );


                return;

            }


            const script =
                document.createElement(
                    "script"
                );


            script.src =
                src;

            script.async =
                false;


            script.onload =
                function(){

                    resolve();

                };


            script.onerror =
                function(){

                    reject(
                        new Error(
                            "Unable to load Firebase SDK: " +
                            src
                        )
                    );

                };


            document.head.appendChild(
                script
            );

        }
    );

}


/* ==========================================================
   INITIALIZE FIREBASE
========================================================== */

async function initializePAPPRITOFirebase(){

    try{

        /* ==================================================
           FIREBASE APP SDK
        ================================================== */

        if(
            typeof firebase ===
            "undefined"
        ){

            await loadFirebaseScript(
                "https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"
            );

        }


        /* ==================================================
           FIREBASE REALTIME DATABASE SDK
        ================================================== */

        if(
            typeof firebase.database !==
            "function"
        ){

            await loadFirebaseScript(
                "https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js"
            );

        }


        /* ==================================================
           INITIALIZE APP
        ================================================== */

        if(
            !firebase.apps ||
            firebase.apps.length === 0
        ){

            firebase.initializeApp(
                PAPPRITO_FIREBASE_CONFIG
            );

        }


        console.log(
            "✅ PAPPRITO Firebase Connected"
        );


        return true;

    }catch(error){

        console.error(
            "❌ PAPPRITO Firebase Initialization Error:",
            error
        );


        return false;

    }

}


/* ==========================================================
   DOM READY
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    async function(){

        const bookingForm =
            document.getElementById(
                "bookingForm"
            );


        if(!bookingForm){

            console.warn(
                "PAPPRITO reservation form not found."
            );

            return;

        }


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
           INITIALIZE FIREBASE
        ================================================== */

        const firebaseReady =
            await initializePAPPRITOFirebase();


        if(firebaseReady){

            console.log(
                "✅ Reservation system ready."
            );

        }
        else{

            console.error(
                "❌ Reservation system Firebase is not ready."
            );

        }

    }
);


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
       FIREBASE
    ====================================================== */

    const firebaseReady =
        await initializePAPPRITOFirebase();


    if(!firebaseReady){

        showReservationStatus(
            "error",
            "Reservation system is currently unavailable. Please refresh the page and try again."
        );

        return;

    }


    if(
        typeof firebase ===
        "undefined"
    ){

        showReservationStatus(
            "error",
            "Reservation system is currently unavailable. Please try again later."
        );

        console.error(
            "Firebase SDK is not loaded."
        );

        return;

    }


    if(
        !firebase.apps ||
        firebase.apps.length === 0
    ){

        showReservationStatus(
            "error",
            "Reservation system is not connected to Firebase."
        );

        console.error(
            "Firebase has not been initialized."
        );

        return;

    }


    if(
        typeof firebase.database !==
        "function"
    ){

        showReservationStatus(
            "error",
            "Realtime Database is currently unavailable."
        );

        console.error(
            "Firebase Realtime Database SDK is not loaded."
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
           RESERVATION REFERENCE
        ================================================== */

        const reservationRef =
            firebase
                .database()
                .ref("reservations")
                .push();


        const reservationId =
            reservationRef.key;


        if(!reservationId){

            throw new Error(
                "Unable to generate reservation ID."
            );

        }


        /* ==================================================
           RESERVATION OBJECT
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
            "📤 Sending reservation:",
            reservation
        );


        /* ==================================================
           SAVE TO FIREBASE
        ================================================== */

        await reservationRef.set(
            reservation
        );


        console.log(
            "✅ Reservation saved:",
            reservationId
        );


        /* ==================================================
           SUCCESS MESSAGE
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


        /* ==================================================
           RESTORE DATE MINIMUM
        ================================================== */

        setMinimumReservationDate();


        /* ==================================================
           SCROLL STATUS INTO VIEW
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
            "❌ Reservation save error:",
            error
        );


        let errorMessage =
            "We could not send your reservation. Please try again.";


        /* ==================================================
           FIREBASE PERMISSION ERROR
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
                "Reservation could not be saved because Firebase permission was denied. Please contact PAPPRITO staff.";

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
                "Network connection problem. Please check your internet connection and try again.";

        }


        /* ==================================================
           UNKNOWN ERROR
        ================================================== */

        else if(
            error &&
            error.message
        ){

            console.error(
                "Firebase error message:",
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
