
/* ==========================================
   FQH STUDIO — INTERACTIVE HERO LINES
   Cursor-based parallax
========================================== */

(() => {
    'use strict';

    const hero = document.querySelector('.hero#home');

    if (!hero) return;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    const finePointer = window.matchMedia(
        '(pointer: fine)'
    );

    if (reducedMotion.matches || !finePointer.matches) {
        return;
    }

    let targetX = 0;
    let targetY = 0;

    let currentX = 0;
    let currentY = 0;

    let animationFrame = 0;

    function applyPosition() {
        hero.style.setProperty(
            '--fqh-lines-x',
            `${currentX.toFixed(2)}px`
        );

        hero.style.setProperty(
            '--fqh-lines-y',
            `${currentY.toFixed(2)}px`
        );
    }

    function animateLines() {
        // Smooth movement toward cursor target
        currentX += (targetX - currentX) * 0.09;
        currentY += (targetY - currentY) * 0.09;

        applyPosition();

        const stillMoving =
            Math.abs(targetX - currentX) > 0.08 ||
            Math.abs(targetY - currentY) > 0.08;

        if (stillMoving) {
            animationFrame = requestAnimationFrame(animateLines);
        } else {
            currentX = targetX;
            currentY = targetY;

            applyPosition();
            animationFrame = 0;
        }
    }

    function requestAnimation() {
        if (!animationFrame) {
            animationFrame = requestAnimationFrame(animateLines);
        }
    }

    function handlePointerMove(event) {
        const rect = hero.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        // Cursor position normalized from -1 to 1
        const nx =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        const ny =
            ((event.clientY - rect.top) / rect.height) * 2 - 1;

        // Background moves opposite to cursor
        targetX = -nx * 24;
        targetY = -ny * 18;

        requestAnimation();
    }

    function handlePointerLeave() {
        // Return lines smoothly to their original position
        targetX = 0;
        targetY = 0;

        requestAnimation();
    }

    hero.addEventListener(
        'pointermove',
        handlePointerMove,
        { passive: true }
    );

    hero.addEventListener(
        'pointerleave',
        handlePointerLeave,
        { passive: true }
    );

})();
