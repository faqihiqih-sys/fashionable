
/* =========================================================
   FQH STUDIO — INNER PAGES MOTION ENGINE
   Catalog / Product / About / Contact
========================================================= */

(() => {
    'use strict';

    if (window.FQHInnerPages) return;

    const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

// Desktop menunggu bagian gambar terlihat lebih banyak.
// Mobile mempertahankan perilaku animasi sebelumnya.
const targets = new Set();

let observer = null;
let aboutImageObserver = null;

const desktopAboutImage =
    window.matchMedia('(min-width: 601px)').matches
        ? document.querySelector('.fqh-about-image')
        : null;

    /* -------------------------------------
       PREPARE REVEAL ELEMENTS
    ------------------------------------- */

    function prepare(selector, effect = 'up', delay = 0) {
        document.querySelectorAll(selector).forEach((element, index) => {
            if (element.dataset.fqhPrepared === 'true') return;

            element.dataset.fqhPrepared = 'true';

            element.classList.add(
                'fqh-inner-reveal',
                `fqh-inner-${effect}`
            );

            element.style.setProperty(
                '--fqh-inner-delay',
                `${Math.min(index * 55 + delay, 180)}ms`
            );

            targets.add(element);
        });
    }

    function scanPage() {
        // Shared page hero
        prepare('.fqh-page-hero .eyebrow', 'up', 0);
        prepare('.fqh-page-title', 'mask', 100);
        prepare('.fqh-page-description', 'up', 180);

        // Catalog
        prepare('.fqh-filterbar', 'up', 80);

        // Product detail
        prepare('.fqh-product-visual', 'left', 0);
        prepare('.fqh-product-info > *', 'up', 100);

        // About
        prepare('.fqh-about-copy > *', 'up', 30);
prepare('.fqh-about-image', 'right', 40);
prepare('.fqh-values .fqh-value', 'up', 40);

        // Contact
        prepare('.fqh-contact-copy > *', 'left', 80);
        prepare('.fqh-contact-form', 'right', 140);
        prepare('.fqh-form-field', 'up', 150);
    }

    /* -------------------------------------
       INITIALIZE
    ------------------------------------- */

    scanPage();

    function showAll() {
        targets.forEach(element => {
            element.classList.add('fqh-inner-visible');
        });
    }

    if (reducedMotion.matches) {
        showAll();

    } else if ('IntersectionObserver' in window) {

        document.documentElement.classList.add(
            'fqh-inner-ready'
        );

        observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    const element = entry.target;

                    if (entry.isIntersecting) {
                        element.classList.add(
                            'fqh-inner-visible'
                        );
                    } else {
                        element.classList.remove(
                            'fqh-inner-visible'
                        );
                    }
                });
            },
            {
                root: null,
                rootMargin: '0px 0px -3% 0px',
                threshold: 0
            }
        );

        // Observer utama: semua elemen kecuali foto About desktop
targets.forEach(element => {
    if (element !== desktopAboutImage) {
        observer.observe(element);
    }
});

// Observer khusus foto About desktop (menunggu gambar masuk ke zona pandang nyaman agar animasi terlihat saat mulai scroll)
if (desktopAboutImage) {

    aboutImageObserver = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {

                if (entry.isIntersecting) {
                    entry.target.classList.add(
                        'fqh-inner-visible'
                    );
                } else {
                    entry.target.classList.remove(
                        'fqh-inner-visible'
                    );
                }

            });
        },
        {
            root: null,
            rootMargin: '0px 0px -12% 0px',
            threshold: 0.12
        }
    );

    aboutImageObserver.observe(desktopAboutImage);
}

// Interactive Optical Color Loupe & Scroll Parallax untuk Halaman About
const aboutFrame = document.getElementById('aboutLookbookFrame');
if (aboutFrame) {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    const cue = aboutFrame.querySelector('.fqh-about-cue');
    if (cue && isTouch) {
        cue.textContent = 'TAP FOR COLOR';
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetR = 0;
    let currentR = 0;
    let rafId = 0;

    function renderLoupe() {
        currentX += (targetX - currentX) * 0.2;
        currentY += (targetY - currentY) * 0.2;
        currentR += (targetR - currentR) * 0.18;

        aboutFrame.style.setProperty('--about-loupe-x', `${currentX.toFixed(1)}px`);
        aboutFrame.style.setProperty('--about-loupe-y', `${currentY.toFixed(1)}px`);
        aboutFrame.style.setProperty('--about-loupe-r', `${currentR.toFixed(1)}px`);
        aboutFrame.style.setProperty('--about-loupe-opacity', currentR > 2 ? '1' : '0');

        if (
            Math.abs(targetX - currentX) > 0.3 ||
            Math.abs(targetY - currentY) > 0.3 ||
            Math.abs(targetR - currentR) > 0.3
        ) {
            rafId = requestAnimationFrame(renderLoupe);
        } else {
            rafId = 0;
        }
    }

    if (isTouch) {
        aboutFrame.addEventListener('click', () => {
            aboutFrame.classList.toggle('is-color-open');
        });
    } else {
        aboutFrame.addEventListener('pointerenter', (e) => {
            const rect = aboutFrame.getBoundingClientRect();
            targetX = currentX = e.clientX - rect.left;
            targetY = currentY = e.clientY - rect.top;
            targetR = 96;
            aboutFrame.classList.add('is-inspecting');
            if (!rafId) rafId = requestAnimationFrame(renderLoupe);
        });

        aboutFrame.addEventListener('pointermove', (e) => {
            const rect = aboutFrame.getBoundingClientRect();
            targetX = e.clientX - rect.left;
            targetY = e.clientY - rect.top;
            targetR = 96;
            if (!rafId) rafId = requestAnimationFrame(renderLoupe);
        }, { passive: true });

        aboutFrame.addEventListener('pointerleave', () => {
            targetR = 0;
            aboutFrame.classList.remove('is-inspecting');
            if (!rafId) rafId = requestAnimationFrame(renderLoupe);
        });
    }

    if (!reducedMotion.matches) {
        window.addEventListener('scroll', () => {
            const rect = aboutFrame.getBoundingClientRect();
            const progress = (rect.top - window.innerHeight * 0.5) / window.innerHeight;
            const offset = Math.max(-24, Math.min(24, progress * -28));
            aboutFrame.style.setProperty('--about-scroll-y', `${offset.toFixed(1)}px`);
        }, { passive: true });
    }
}

    } else {
        showAll();
    }

    /* -------------------------------------
       ACTIVE NAVIGATION
    ------------------------------------- */

    const currentPage = (
        window.location.pathname.split('/').pop() || 'index.html'
    ).toLowerCase();

    document.querySelectorAll('.nav-menu a').forEach(link => {
        const href = link.getAttribute('href');

        if (!href || href.startsWith('#')) return;

        const destination = href.split('/').pop().toLowerCase();

        if (destination === currentPage) {
            link.classList.add('fqh-nav-current');
            link.setAttribute('aria-current', 'page');
        }
    });

    /* -------------------------------------
       CATALOG FILTER
    ------------------------------------- */

    const filterButtons = document.querySelectorAll('[data-filter]');
    const productGrid = document.querySelector('.page-catalog .product-grid');
    const productCards = document.querySelectorAll(
        '.product-grid .product-card'
    );
    const catalogCount = document.getElementById('catalogCount');
    const totalObjects = productCards.length;

    function updateCount(number) {
        if (!catalogCount) return;

        catalogCount.textContent =
            `${String(number).padStart(2, '0')} / ${String(totalObjects).padStart(2, '0')} OBJECTS`;
    }

    filterButtons.forEach(button => {

        button.addEventListener('click', () => {

            const filter = button.dataset.filter;

            filterButtons.forEach(item => {
                item.classList.remove('active');
            });

            button.classList.add('active');

            if (productGrid) {
                productGrid.classList.toggle('is-filtered', filter !== 'all');
            }

            let visibleCount = 0;

            productCards.forEach(card => {

                const category = card.dataset.category;
                const shouldShow =
                    filter === 'all' || category === filter;

                card.hidden = !shouldShow;

                if (shouldShow) {
                    visibleCount++;
                    card.style.setProperty(
                        '--fqh-delay',
                        `${Math.min((visibleCount - 1) * 70, 320)}ms`
                    );
                }
            });

            updateCount(visibleCount);

            // Refresh existing FQH product-card reveal observer.
            requestAnimationFrame(() => {
                window.FQHPageAnimations?.refresh();
            });

        });

    });

    updateCount(totalObjects);
    /* -------------------------------------
       PUBLIC CONTROLS
    ------------------------------------- */

    window.FQHInnerPages = {

        refresh() {
            if (!observer) return;

            scanPage();

            targets.forEach(element => {
    if (element !== desktopAboutImage) {
        observer.observe(element);
    }
});

        },

        destroy() {
            observer?.disconnect();
            aboutImageObserver?.disconnect();

            document.documentElement.classList.remove(
                'fqh-inner-ready'
            );

            targets.forEach(element => {
                element.classList.remove(
                    'fqh-inner-reveal',
                    'fqh-inner-up',
                    'fqh-inner-left',
                    'fqh-inner-right',
                    'fqh-inner-mask',
                    'fqh-inner-visible'
                );

                element.style.removeProperty(
                    '--fqh-inner-delay'
                );

                delete element.dataset.fqhPrepared;
            });

            delete window.FQHInnerPages;
        }

    };

})();

/* NAVBAR ACTIVE PAGE */

(() => {
    const currentPage =
        location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-menu a").forEach(link => {
        const targetPage = link.getAttribute("href")
            ?.split("?")[0]
            .split("#")[0];

        const active = targetPage === currentPage;

        link.classList.toggle("fqh-nav-current", active);

        if (active) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });
})();