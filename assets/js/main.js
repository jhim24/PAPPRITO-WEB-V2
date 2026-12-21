/* ==========================================================
   PAPPRITO MAIN.JS
   SAFE GLOBAL SCRIPT
   Works on all PAPPRITO pages
========================================================== */

"use strict";


/* ==========================================================
   ACTIVE NAVIGATION
========================================================== */

(function initializeActiveNavigation() {

    const sections =
        document.querySelectorAll("section");

    const navLinks =
        document.querySelectorAll(".nav-menu a");


    /*
     * If this page does not have navigation,
     * simply stop this section.
     */

    if (!sections.length || !navLinks.length) {
        return;
    }


    window.addEventListener("scroll", function () {

        let current = "";


        sections.forEach(function (section) {

            const sectionTop =
                section.offsetTop - 120;


            if (window.scrollY >= sectionTop) {

                const sectionId =
                    section.getAttribute("id");


                if (sectionId) {

                    current = sectionId;

                }

            }

        });


        navLinks.forEach(function (link) {

            link.classList.remove("active");


            const href =
                link.getAttribute("href");


            if (
                href &&
                href === "#" + current
            ) {

                link.classList.add("active");

            }

        });

    });

})();


/* ==========================================================
   MOBILE MENU
========================================================== */

(function initializeMobileMenu() {

    const menuToggle =
        document.querySelector(".menu-toggle");

    const mobileMenu =
        document.querySelector(".mobile-menu");

    const menuClose =
        document.querySelector(".menu-close");

    const menuOverlay =
        document.querySelector(".menu-overlay");

    const mobileLinks =
        document.querySelectorAll(".mobile-nav a");


    /*
     * CLOSE MENU
     */

    function closeMenu() {

        if (mobileMenu) {

            mobileMenu.classList.remove(
                "active"
            );

        }


        if (menuOverlay) {

            menuOverlay.classList.remove(
                "active"
            );

        }


        /*
         * Restore body scrolling
         * if the menu previously disabled it.
         */

        document.body.classList.remove(
            "menu-open"
        );

    }


    /*
     * OPEN MENU
     */

    if (
        menuToggle &&
        mobileMenu &&
        menuOverlay
    ) {

        menuToggle.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                console.log(
                    "PAPPRITO: Mobile menu opened"
                );


                mobileMenu.classList.add(
                    "active"
                );


                menuOverlay.classList.add(
                    "active"
                );


                document.body.classList.add(
                    "menu-open"
                );

            }
        );

    }


    /*
     * CLOSE BUTTON
     */

    if (menuClose) {

        menuClose.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                closeMenu();

            }
        );

    }


    /*
     * OVERLAY
     */

    if (menuOverlay) {

        menuOverlay.addEventListener(
            "click",
            function () {

                closeMenu();

            }
        );

    }


    /*
     * MOBILE NAVIGATION LINKS
     */

    if (mobileLinks.length) {

        mobileLinks.forEach(
            function (link) {

                if (!link) {
                    return;
                }


                link.addEventListener(
                    "click",
                    function () {

                        closeMenu();

                    }
                );

            }
        );

    }


    /*
     * ESC KEY
     */

    document.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Escape") {

                closeMenu();

            }

        }
    );


})();


/* ==========================================================
   HERO VIDEO PLAY / PAUSE
========================================================== */

(function initializeHeroVideo() {

    function setupHeroVideo() {

        const button =
            document.getElementById(
                "music-toggle"
            );

        const video =
            document.getElementById(
                "hero-video"
            );


        /*
         * This page does not have a hero video.
         * Nothing to do.
         */

        if (!button || !video) {

            return;

        }


        /*
         * Prevent duplicate event listeners.
         */

        if (
            button.dataset.videoInitialized ===
            "true"
        ) {

            return;

        }


        button.dataset.videoInitialized =
            "true";


        /*
         * PLAY / PAUSE
         */

        button.addEventListener(
            "click",
            async function () {

                if (video.paused) {

                    try {

                        await video.play();


                        button.innerHTML = `
                            <i class="fa-solid fa-pause"></i>
                            <span>Pause Video</span>
                        `;


                    } catch (error) {

                        console.error(
                            "PAPPRITO: Hero video play error",
                            error
                        );

                    }

                } else {

                    video.pause();


                    button.innerHTML = `
                        <i class="fa-solid fa-play"></i>
                        <span>Play Video</span>
                    `;

                }

            }
        );


    }


    /*
     * DOM READY
     */

    if (
        document.readyState ===
        "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            setupHeroVideo
        );

    } else {

        setupHeroVideo();

    }

})();


/* ==========================================================
   PAPPRITO MAIN JS READY
========================================================== */

console.log(
    "PAPPRITO MAIN JS LOADED"
);

At palitan din natin ang script sa "menu.html"

Sa pinakababa ng "menu.html", gamitin ito:

<!-- Firebase -->
<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js"></script>

<!-- Firebase Config -->
<script src="../firebase/firebase-config.js"></script>

<!-- Menu JS -->
<script src="../assets/js/menu.js?v=20261221-2"></script>

<!-- Main JS -->
<script src="../assets/js/main.js?v=20261221-2"></script>

Important: kailangan parehong bagong "main.js" ang nasa server at may "?v=20261221-2" ang script, para siguradong hindi gamitin ng Chrome ang lumang cached file.

Pagkatapos, Ctrl + Shift + R.

Sa Console dapat makita:

PAPPRITO MAIN JS LOADED
PAPPRITO PRODUCTS LOADED: 13
PAPPRITO MENU READY
Products: 13
Categories: 6

at dapat mawala na ang:

main.js:51
Cannot read properties of null

Kung same pa rin kahit ito na ang uploaded code, ang susunod nating gagawin ay tingnan ang actual "main.js" na dine-deploy sa "papprito.com", dahil ibig sabihin ibang file/path ang binabasa ng website.
