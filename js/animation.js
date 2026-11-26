
/* =========================================================
   FQH STUDIO — EDITORIAL SCROLL MOTION V3
   Reversible scroll reveal, editorial wipes, halftone media.
   Clothes rack 3D intentionally untouched.
   ========================================================= */

(() => {
    'use strict';

    if (window.FQHPageAnimations) return;

    const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    const prepared = new Set();
    const scrollTargets = new Set();
    const observers = [];
    const timers = new Set();

    let destroyed = false;
    let scrollFrame = 0;

    const selectors = [
        [
            '.section-heading .eyebrow, .statement-inner > .eyebrow',
            'label',
            65
        ],
        [
            '.section-heading h2, .statement-inner > h2',
            'headline',
            120
        ],
        [
            '.section-heading .text-link, .statement-link',
            'link',
            110
        ],
        [
            '.product-card',
            'card',
            115
        ],
        [
            '.statement-inner > p',
            'copy',
            100
        ],
        [
            '.statement-image',
            'image',
            140
        ],
        [
            '.newsletter > .eyebrow, .newsletter > h2, .newsletter > p',
            'headline',
            95
        ],
        [
            '.newsletter form, .newsletter small',
            'link',
            120
        ],
        [
            '.footer-main > *, .footer-bottom > *',
            'footer',
            75
        ]
    ];

    function addReveal(element, kind, delay, replay = true) {
        if (!element || prepared.has(element)) return;

        prepared.add(element);

        element.classList.add(
            'fqh-motion-item',
            `fqh-motion-${kind}`
        );

        element.style.setProperty(
            '--fqh-delay',
            `${delay}ms`
        );

        if (kind === 'card') {
            const index = [
                ...document.querySelectorAll('.product-card')
            ].indexOf(element);

            element.style.setProperty(
                '--fqh-direction',
                index % 2 ? '1' : '-1'
            );

            const image = element.querySelector('.product-image');

            if (image) {
                image.classList.add('fqh-halftone');
            }
        }

        if (
            kind === 'headline' &&
            element.matches(
                '.section-heading h2, ' +
                '.statement-inner > h2, ' +
                '.newsletter > h2'
            )
        ) {
            element.classList.add('fqh-motion-display');
        }

        if (replay) {
            scrollTargets.add(element);
        }
    }

    function scan() {
        // Intro animation
        addReveal(
            document.querySelector('.navbar .logo'),
            'brand',
            20,
            false
        );

        addReveal(
            document.querySelector('.navbar .nav-right'),
            'brand',
            90,
            false
        );

        addReveal(
            document.querySelector('.hero-heading h1'),
            'hero-title',
            140,
            false
        );

        addReveal(
            document.querySelector('.hero-cta'),
            'link',
            260,
            false
        );

        addReveal(
            document.querySelector('.mobile-brand-signature'),
            'headline',
            280,
            false
        );

        selectors.forEach(([selector, kind, step]) => {
            document.querySelectorAll(selector).forEach(
                (element, index) => {
                    addReveal(
                        element,
                        kind,
                        Math.min(index * step, 360),
                        true
                    );
                }
            );
        });

        // Marquee and 3D rack are intentionally excluded.
    }

    function revealAll() {
        document.querySelectorAll(
            '.fqh-motion-item'
        ).forEach(element => {
            element.classList.add('fqh-in-view');
        });

        observers.forEach(observer => observer.disconnect());
    }

    scan();

    if (reduceMotion.matches) {
        revealAll();

        window.FQHPageAnimations = {
            refresh: scan,
            destroy() {}
        };

        return;
    }

    document.documentElement.classList.add(
        'fqh-motion-ready'
    );

    // Intro sequence
    const hero = [
        '.navbar .logo',
        '.navbar .nav-right',
        '.hero-heading h1',
        '.hero-cta',
        '.mobile-brand-signature'
    ].flatMap(selector => [
        ...document.querySelectorAll(selector)
    ]);

    hero.forEach((element, index) => {
        const id = window.setTimeout(() => {
            timers.delete(id);

            if (!destroyed && element) {
                element.classList.add('fqh-in-view');
            }
        }, 90 + index * 105);

        timers.add(id);
    });

    // Reversible scroll observer
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            const element = entry.target;

            if (entry.isIntersecting) {
                element.classList.add('fqh-in-view');
            } else {
                element.classList.remove('fqh-in-view');
            }
        });
    },
    {
        root: null,
        rootMargin: '0px 0px -5% 0px',
        threshold: 0
    }
);

        scrollTargets.forEach(element => {
            observer.observe(element);
        });

        observers.push(observer);

        // Hero can replay after the opening sequence.
        const heroReplayTimer = window.setTimeout(() => {
            timers.delete(heroReplayTimer);

            if (destroyed) return;

            hero.forEach(element => {
                if (element && prepared.has(element)) {
                    observer.observe(element);
                }
            });
        }, 1150);

        timers.add(heroReplayTimer);

    } else {
        scrollTargets.forEach(element => {
            element.classList.add('fqh-in-view');
        });

        hero.forEach(element => {
            element.classList.add('fqh-in-view');
        });
    }

    // Scroll progress line
    const progress = document.createElement('div');

    progress.className = 'fqh-page-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<span></span>';

    document.body.appendChild(progress);

    const progressFill = progress.firstElementChild;

    function updateProgress() {
        scrollFrame = 0;

        const doc = document.documentElement;

        const max = Math.max(
            1,
            doc.scrollHeight - window.innerHeight
        );

        const amount = Math.min(
            1,
            Math.max(0, window.scrollY / max)
        );

        progressFill.style.transform =
            `scaleX(${amount})`;

        progress.style.opacity =
            window.scrollY > 40 ? '1' : '0';
    }

    function onScroll() {
        if (!scrollFrame) {
            scrollFrame = requestAnimationFrame(
                updateProgress
            );
        }
    }

    window.addEventListener(
        'scroll',
        onScroll,
        { passive: true }
    );

    window.addEventListener(
        'resize',
        onScroll,
        { passive: true }
    );

    updateProgress();

    function onReduceMotionChange(event) {
        if (event.matches) {
            revealAll();
        }
    }

    reduceMotion.addEventListener?.(
        'change',
        onReduceMotionChange
    );

    function refresh() {
        if (destroyed || reduceMotion.matches) return;

        const before = new Set(prepared);

        scan();

        const observer = observers[0];

        scrollTargets.forEach(element => {
            if (!before.has(element)) {
                if (observer) {
                    observer.observe(element);
                } else {
                    element.classList.add('fqh-in-view');
                }
            }
        });
    }

    function destroy() {
        destroyed = true;

        timers.forEach(id => {
            clearTimeout(id);
        });

        timers.clear();

        observers.forEach(observer => {
            observer.disconnect();
        });

        if (scrollFrame) {
            cancelAnimationFrame(scrollFrame);
        }

        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);

        reduceMotion.removeEventListener?.(
            'change',
            onReduceMotionChange
        );

        progress.remove();

        document.documentElement.classList.remove(
            'fqh-motion-ready'
        );

        document.querySelectorAll(
            '.fqh-motion-item'
        ).forEach(element => {
            element.classList.remove(
                'fqh-motion-item',
                'fqh-in-view',
                'fqh-motion-brand',
                'fqh-motion-hero-title',
                'fqh-motion-link',
                'fqh-motion-headline',
                'fqh-motion-label',
                'fqh-motion-image',
                'fqh-motion-card',
                'fqh-motion-copy',
                'fqh-motion-footer',
                'fqh-motion-display'
            );

            element.style.removeProperty('--fqh-delay');
            element.style.removeProperty('--fqh-direction');
        });

        document.querySelectorAll(
            '.fqh-halftone'
        ).forEach(element => {
            element.classList.remove('fqh-halftone');
        });

        delete window.FQHPageAnimations;
    }

    window.FQHPageAnimations = {
        refresh,
        destroy
    };

})();

