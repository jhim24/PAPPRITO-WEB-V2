/* ==========================================================
   PAPPRITO MAIN.JS
   SAFE GLOBAL SCRIPT
   Works on all PAPPRITO pages
   VERSION: 20261221-2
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
     * This page may not have navigation.
     * Nothing to do.
     */

    if (!sections.length || !navLinks.length) {
        return;
    }


    window.addEventListener(
        "scroll",
        function () {

            let current = "";


            sections.forEach(
                function (section) {

                    const sectionTop =
                        section.offsetTop - 120;


                    if (
                        window.scrollY >=
                        sectionTop
                    ) {

                        const sectionId =
                            section.getAttribute(
                                "id"
                            );


                        if (sectionId) {

                            current =
                                sectionId;

                        }

                    }

                }
            );


            navLinks.forEach(
                function (link) {

                    if (!link) {
                        return;
                    }


                    link.classList.remove(
                        "active"
                    );


                    const href =
                        link.getAttribute(
                            "href"
                        );


                    if (
                        href &&
                        href ===
                        "#" + current
                    ) {

                        link.classList.add(
                            "active"
                        );

                    }

                }
            );

        }
    );

})();


/* ==========================================================
   MOBILE MENU
========================================================== */

(function initializeMobileMenu() {

    const menuToggle =
        document.querySelector(
            ".menu-toggle"
        );


    const mobileMenu =
        document.querySelector(
            ".mobile-menu"
        );


    const menuClose =
        document.querySelector(
            ".menu-close"
        );


    const menuOverlay =
        document.querySelector(
            ".menu-overlay"
        );


    const mobileLinks =
        document.querySelectorAll(
            ".mobile-nav a"
        );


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


        if (
            document.body
        ) {

            document.body.classList.remove(
                "menu-open"
            );

        }

    }


    /*
     * OPEN MENU
     */

    if (
        menuToggle &&
        mobileMenu &&
        menuOverlay
    ) {

        /*
         * Prevent duplicate listener.
         */

        if (
            menuToggle.dataset
                .mobileMenuInitialized !==
            "true"
        ) {

            menuToggle.dataset
                .mobileMenuInitialized =
                "true";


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


                    if (
                        document.body
                    ) {

                        document.body.classList.add(
                            "menu-open"
                        );

                    }

                }
            );

        }

    }


    /*
     * CLOSE BUTTON
     */

    if (menuClose) {

        if (
            menuClose.dataset
                .mobileCloseInitialized !==
            "true"
        ) {

            menuClose.dataset
                .mobileCloseInitialized =
                "true";


            menuClose.addEventListener(
                "click",
                function (event) {

                    event.preventDefault();

                    closeMenu();

                }
            );

        }

    }


    /*
     * OVERLAY
     */

    if (menuOverlay) {

        if (
            menuOverlay.dataset
                .mobileOverlayInitialized !==
            "true"
        ) {

            menuOverlay.dataset
                .mobileOverlayInitialized =
                "true";


            menuOverlay.addEventListener(
                "click",
                function () {

                    closeMenu();

                }
            );

        }

    }


    /*
     * MOBILE NAVIGATION LINKS
     */

    if (
        mobileLinks &&
        mobileLinks.length
    ) {

        mobileLinks.forEach(
            function (link) {

                if (!link) {
                    return;
                }


                if (
                    link.dataset
                        .mobileLinkInitialized ===
                    "true"
                ) {

                    return;

                }


                link.dataset
                    .mobileLinkInitialized =
                    "true";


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

            if (
                event.key ===
                "Escape"
            ) {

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
         * This page does not have
         * a hero video.
         */

        if (
            !button ||
            !video
        ) {

            return;

        }


        /*
         * Prevent duplicate listeners.
         */

        if (
            button.dataset
                .videoInitialized ===
            "true"
        ) {

            return;

        }


        button.dataset
            .videoInitialized =
            "true";


        /*
         * PLAY / PAUSE
         */

        button.addEventListener(
            "click",
            async function () {

                if (
                    video.paused
                ) {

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


console.log(
    "PAPPRITO MAIN JS VERSION: 20261221-2"
);
