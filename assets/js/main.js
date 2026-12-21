/* ==========================================================
   ACTIVE NAVIGATION
========================================================== */

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-menu a");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const sectionTop = section.offsetTop - 120;

        if (window.scrollY >= sectionTop) {

            current = section.getAttribute("id");

        }

    });

    navLinks.forEach(link => {

        link.classList.remove("active");

        if (
            link.getAttribute("href") === "#" + current
        ) {

            link.classList.add("active");

        }

    });

});


/* ==========================================================
   MOBILE MENU
========================================================== */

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


/* ==========================================================
   OPEN MENU
========================================================== */

if (
    menuToggle &&
    mobileMenu &&
    menuOverlay
) {

    menuToggle.addEventListener("click", () => {

        console.log("Hamburger clicked");

        mobileMenu.classList.add("active");

        menuOverlay.classList.add("active");

    });

}


/* ==========================================================
   CLOSE MENU FUNCTION
========================================================== */

function closeMenu() {

    if (mobileMenu) {

        mobileMenu.classList.remove("active");

    }

    if (menuOverlay) {

        menuOverlay.classList.remove("active");

    }

}


/* ==========================================================
   CLOSE BUTTON
========================================================== */

if (menuClose) {

    menuClose.addEventListener(
        "click",
        closeMenu
    );

}


/* ==========================================================
   OVERLAY
========================================================== */

if (menuOverlay) {

    menuOverlay.addEventListener(
        "click",
        closeMenu
    );

}


/* ==========================================================
   CLOSE WHEN MENU LINK IS CLICKED
========================================================== */

mobileLinks.forEach(link => {

    link.addEventListener(
        "click",
        closeMenu
    );

});


/* ==========================================================
   HERO VIDEO PLAY / PAUSE
========================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const button =
            document.getElementById(
                "music-toggle"
            );

        const video =
            document.getElementById(
                "hero-video"
            );


        /*
        ------------------------------------------------------
        HERO VIDEO NOT AVAILABLE ON THIS PAGE
        ------------------------------------------------------
        */

        if (!button || !video) {

            return;

        }


        /*
        ------------------------------------------------------
        PLAY / PAUSE
        ------------------------------------------------------
        */

        button.addEventListener(
            "click",
            async () => {

                if (video.paused) {

                    try {

                        await video.play();

                        button.innerHTML = `
                            <i class="fa-solid fa-pause"></i>
                            <span>Pause Video</span>
                        `;

                    } catch (err) {

                        console.error(
                            "Hero video play error:",
                            err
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
);
