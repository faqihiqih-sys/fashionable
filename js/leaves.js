
/* ==========================================
   FQH STUDIO — FLOATING ABSTRACT LEAVES
   Lightweight Canvas 2D
========================================== */

(() => {
    'use strict';

    const hero = document.querySelector('.hero#home');

    if (!hero) return;

    const canvas = hero.querySelector('.hero-leaf-particles');

    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });

    if (!ctx) return;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    let width = 0;
    let height = 0;
    let dpr = 1;

    let leaves = [];
    let rafId = 0;
    let lastFrame = 0;

    let heroVisible = true;

    const random = (min, max) =>
        Math.random() * (max - min) + min;

    const leafColors = [
    '#536f59',
    '#71866a',
    '#9a9b72',
    '#a68d70'
];

    function createLeaf(randomY = true) {
        return {
            x: random(0, width),

            y: randomY
                ? random(0, height)
                : random(-40, -10),

            size: random(8, 14),

            speedY: random(0.18, 0.42),
driftX: random(-0.22, 0.22),

            phase: random(0, Math.PI * 2),
            sway: random(0.25, 0.55),

            rotation: random(0, Math.PI * 2),
            spin: random(-0.006, 0.006),

            alpha: random(0.48, 0.72),

            color: leafColors[
                Math.floor(Math.random() * leafColors.length)
            ]
        };
    }

    function getParticleCount() {
    return width <= 600 ? 7 : 14;
}

    function resizeCanvas() {
        const rect = hero.getBoundingClientRect();

        width = rect.width;
        height = rect.height;

        dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = getParticleCount();

        if (leaves.length > count) {
            leaves.length = count;
        }

        while (leaves.length < count) {
            leaves.push(createLeaf());
        }

        drawLeaves();
    }

    function drawLeaf(leaf) {
        const s = leaf.size;

        ctx.save();

        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);

        ctx.globalAlpha = leaf.alpha;
        ctx.fillStyle = leaf.color;

        // Organic abstract leaf shape
        ctx.beginPath();

        ctx.moveTo(-s, 0);

        ctx.bezierCurveTo(
            -s * 0.65, -s * 0.9,
            s * 0.45, -s * 0.9,
            s, 0
        );

        ctx.bezierCurveTo(
            s * 0.45, s * 0.85,
            -s * 0.55, s * 0.75,
            -s, 0
        );

        ctx.closePath();
        ctx.fill();

        // Delicate center vein
        ctx.beginPath();

        ctx.moveTo(-s * 0.8, 0);
        ctx.quadraticCurveTo(0, -s * 0.05, s * 0.85, 0);

        ctx.strokeStyle = 'rgba(255,255,255,0.42)';
        ctx.lineWidth = 0.55;
        ctx.stroke();

        ctx.restore();
    }

    function drawLeaves() {
        ctx.clearRect(0, 0, width, height);

        leaves.forEach(drawLeaf);
    }

    function updateLeaves(delta) {
        leaves.forEach((leaf) => {
            leaf.phase += 0.012 * delta;

            // Soft natural floating movement
            leaf.x += (
                leaf.driftX +
                Math.sin(leaf.phase) * leaf.sway
            ) * delta;

            leaf.y += leaf.speedY * delta;

            leaf.rotation += leaf.spin * delta;

            // Re-enter from the top
            if (leaf.y > height + 25) {
                Object.assign(leaf, createLeaf(false));
            }

            // Keep particles within horizontal boundaries
            if (leaf.x < -25) leaf.x = width + 20;
            if (leaf.x > width + 25) leaf.x = -20;
        });
    }

    function animate(now) {
        rafId = 0;

        if (!heroVisible || document.hidden || reducedMotion.matches) {
            return;
        }

        // Limit canvas rendering to approximately 30 FPS
        if (lastFrame && now - lastFrame < 1000 / 30) {
            rafId = requestAnimationFrame(animate);
            return;
        }

        const delta = lastFrame
            ? Math.min((now - lastFrame) / 16.67, 2)
            : 1;

        lastFrame = now;

        updateLeaves(delta);
        drawLeaves();

        rafId = requestAnimationFrame(animate);
    }

    function start() {
        if (
            rafId ||
            !heroVisible ||
            document.hidden ||
            reducedMotion.matches
        ) {
            return;
        }

        lastFrame = 0;
        rafId = requestAnimationFrame(animate);
    }

    function stop() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
        }
    }

    function syncAnimation() {
        if (
            heroVisible &&
            !document.hidden &&
            !reducedMotion.matches
        ) {
            start();
        } else {
            stop();
            drawLeaves();
        }
    }

    // Initialize
    resizeCanvas();

    // Observe Hero visibility
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            heroVisible = entries[0].isIntersecting;
            syncAnimation();
        }, { threshold: 0.01 });

        observer.observe(hero);
    }

    // Handle resizing
    if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(hero);
    } else {
        window.addEventListener('resize', resizeCanvas);
    }

    document.addEventListener('visibilitychange', syncAnimation);

    reducedMotion.addEventListener?.('change', syncAnimation);

    syncAnimation();

})();
