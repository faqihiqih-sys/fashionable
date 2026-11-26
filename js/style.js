/* =====================================
   FQH STUDIO - MAIN JAVASCRIPT
===================================== */

// @ts-nocheck


/* =================================================
   FQH STUDIO — MOBILE FLOATING DOCK CONTROLLER
================================================= */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    // Save original desktop positions
    const navOriginalParent = navMenu.parentElement;
    const navOriginalNext = navMenu.nextElementSibling;

    const toggleOriginalParent = menuToggle.parentElement;
    const toggleOriginalNext = menuToggle.nextElementSibling;

    // Create independent floating container
    const dock = document.createElement("div");
    dock.className = "fqh-mobile-nav-dock";

    const mobileQuery = window.matchMedia("(max-width: 600px)");

    function setMenuState(open) {
        navMenu.classList.toggle("active", open);

        menuToggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        menuToggle.setAttribute(
            "aria-label",
            open ? "Close navigation" : "Open navigation"
        );
    }

    function moveToMobileDock() {

        if (!dock.isConnected) {
            document.body.appendChild(dock);
        }

        // Move menu outside navbar and animated nav-right
        if (navMenu.parentElement !== dock) {
            dock.appendChild(navMenu);
        }

        // Move hamburger outside navbar as well
        if (menuToggle.parentElement !== dock) {
            dock.appendChild(menuToggle);
        }
    }

    function restoreDesktopNavbar() {

        setMenuState(false);

        // Restore desktop menu before nav-right
        if (navMenu.parentElement === dock) {
            if (
                navOriginalNext &&
                navOriginalNext.parentElement === navOriginalParent
            ) {
                navOriginalParent.insertBefore(
                    navMenu,
                    navOriginalNext
                );
            } else {
                navOriginalParent.appendChild(navMenu);
            }
        }

        // Restore hamburger to original nav-right
        if (menuToggle.parentElement === dock) {
            if (
                toggleOriginalNext &&
                toggleOriginalNext.parentElement === toggleOriginalParent
            ) {
                toggleOriginalParent.insertBefore(
                    menuToggle,
                    toggleOriginalNext
                );
            } else {
                toggleOriginalParent.appendChild(menuToggle);
            }
        }

        dock.remove();
    }

    function syncNavigation() {

        if (mobileQuery.matches) {
            moveToMobileDock();
        } else {
            restoreDesktopNavbar();
        }
    }

    // Hamburger click
    menuToggle.addEventListener("click", () => {
        setMenuState(
            !navMenu.classList.contains("active")
        );
    });

    // Close after navigation
    navMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            setMenuState(false);
        });
    });

    // Close outside dock
    document.addEventListener("pointerdown", event => {

        if (!navMenu.classList.contains("active")) return;

        if (!dock.contains(event.target)) {
            setMenuState(false);
        }
    });

    // Close with Escape
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            setMenuState(false);
        }
    });

    // Switch layout between mobile and desktop
    mobileQuery.addEventListener("change", syncNavigation);

    window.addEventListener(
        "resize",
        syncNavigation,
        { passive: true }
    );

    // Initial layout
    menuToggle.setAttribute("aria-expanded", "false");
    syncNavigation();
}


/* CLOTHING RAIL */

/* =====================================
   FQH STD - 2.5D INTERACTIVE RAIL
===================================== */

const rail = document.getElementById("railStage");
const track = document.getElementById("clothesTrack");

if (rail && track) {

    // Clone collection for infinite movement
    const originalItems = [...track.children];

    originalItems.forEach(item => {
        const clone = item.cloneNode(true);

        clone.classList.add("rail-clone");
        clone.setAttribute("aria-hidden", "true");

        track.appendChild(clone);
    });

    let position = 0;
    let totalWidth = 0;

    let dragging = false;
    let startX = 0;
    let lastX = 0;

    let velocity = 0;
    let lastTime = 0;

    const autoSpeed = 0.35;

    let animationId = null;


    // Calculate original collection width
    function measureRail() {

        const firstClone =
            track.querySelector(".rail-clone");

        if (!firstClone) return;

        totalWidth = firstClone.offsetLeft;

    }


    // Normalize infinite position
    function normalizePosition() {

        if (totalWidth <= 0) return;

        while (position <= -totalWidth) {
            position += totalWidth;
        }

        while (position > 0) {
            position -= totalWidth;
        }

    }


    // Render track
    function renderRail() {

        track.style.transform =
            `translate3d(${position}px, 0, 0)`;

    }


    // Animation loop
    function animateRail() {

        if (!dragging) {

            if (Math.abs(velocity) > 0.15) {

                position += velocity;
                velocity *= 0.94;

            } else {

                velocity = 0;
                position -= autoSpeed;

            }

        }

        normalizePosition();
        renderRail();

        animationId = requestAnimationFrame(
            animateRail
        );

    }


    // Start drag
    function onDragStart(e) {

        if (e.pointerType === "mouse" && e.button !== 0) {
            return;
        }

        dragging = true;

        startX = e.clientX;
        lastX = e.clientX;

        velocity = 0;
        lastTime = performance.now();

        rail.classList.add("dragging");

        rail.setPointerCapture(e.pointerId);

    }


    // Move collection
    function onDragMove(e) {

        if (!dragging) return;

        const now = performance.now();

        const delta = e.clientX - lastX;

        position += delta;

        const elapsed = Math.max(
            now - lastTime,
            1
        );

        velocity = delta / elapsed * 16;

        velocity = Math.max(
            -35,
            Math.min(35, velocity)
        );

        lastX = e.clientX;
        lastTime = now;

        normalizePosition();
        renderRail();

    }


    // Release drag
    function onDragEnd() {

        if (!dragging) return;

        dragging = false;

        rail.classList.remove("dragging");

    }


    // Pointer interaction
    rail.addEventListener(
        "pointerdown",
        onDragStart
    );

    rail.addEventListener(
        "pointermove",
        onDragMove
    );

    rail.addEventListener(
        "pointerup",
        onDragEnd
    );

    rail.addEventListener(
        "pointercancel",
        onDragEnd
    );

    rail.addEventListener(
        "lostpointercapture",
        onDragEnd
    );


    // Pause on mouse hover
    rail.addEventListener("mouseenter", () => {
        velocity = 0;
    });


    // Wait until images are loaded
    function initializeRail() {

        measureRail();

        renderRail();

        if (!animationId) {
            animateRail();
        }

    }


    const images = [...track.querySelectorAll("img")];

    Promise.all(
        images.map(img => {

            if (img.complete) {
                return Promise.resolve();
            }

            return new Promise(resolve => {

                img.addEventListener("load", resolve, {
                    once: true
                });

                img.addEventListener("error", resolve, {
                    once: true
                });

            });

        })
    ).then(initializeRail);


    window.addEventListener("resize", () => {

        measureRail();
        normalizePosition();
        renderRail();

    });

}

/* ==========================================
   DESKTOP — SMOOTH SMART SCROLL NAVBAR
========================================== */

(() => {
    const navbar = document.querySelector('.navbar');
    const desktop = window.matchMedia('(min-width: 601px)');

    if (!navbar) return;

    const STORAGE_KEY = 'fqh_navbar_state';
    let lastScrollY = window.scrollY;
    let scrollDelta = 0;
    let isRestoring = true;

    function getSavedState() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed.path === window.location.pathname ? parsed.state : null;
        } catch {
            return null;
        }
    }

    function saveState(state) {
        try {
            sessionStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    path: window.location.pathname,
                    state
                })
            );
        } catch {
            // Abaikan jika storage dibatasi browser
        }
    }

    function applyHiddenInstantly() {
        const prevTransition = navbar.style.transition;
        navbar.style.transition = 'none';
        navbar.classList.add('fqh-nav-hidden');
        navbar.classList.remove('fqh-nav-scrolled');
        void navbar.offsetHeight;
        navbar.style.transition = prevTransition;
    }

    function applyVisibleInstantly(withBlur) {
        const prevTransition = navbar.style.transition;
        navbar.style.transition = 'none';
        navbar.classList.remove('fqh-nav-hidden');
        navbar.classList.toggle('fqh-nav-scrolled', Boolean(withBlur));
        void navbar.offsetHeight;
        navbar.style.transition = prevTransition;
    }

    function syncNavbarOnLoad() {
        if (!desktop.matches) return;

        const currentY = window.scrollY;
        lastScrollY = currentY;
        scrollDelta = 0;

        // Posisi paling atas halaman -> transparan menyatu dengan hero/ocean
        if (currentY <= 20) {
            applyVisibleInstantly(false);
            saveState('visible');
            return;
        }

        const savedState = getSavedState();

        // Jika sebelumnya tampil di tengah halaman -> langsung tampil dalam keadaan blur
        if (savedState === 'visible') {
            applyVisibleInstantly(true);
        } else {
            // Jika sebelumnya hide -> tetap hide tanpa berkedip
            applyHiddenInstantly();
            saveState('hidden');
        }
    }

    function handleNavbarScroll() {
        if (!desktop.matches) return;

        const currentY = window.scrollY;

        if (isRestoring) {
            lastScrollY = currentY;
            scrollDelta = 0;
            syncNavbarOnLoad();
            return;
        }

        const delta = currentY - lastScrollY;
        lastScrollY = currentY;

        // Kembali ke paling atas -> lepas blur agar transparan seperti awal
        if (currentY <= 20) {
            navbar.classList.remove('fqh-nav-hidden', 'fqh-nav-scrolled');
            scrollDelta = 0;
            saveState('visible');
            return;
        }

        scrollDelta += delta;

        // Scroll ke bawah -> sembunyikan navbar
        if (scrollDelta > 14) {
            navbar.classList.add('fqh-nav-hidden');
            navbar.classList.remove('fqh-nav-scrolled');
            scrollDelta = 0;
            saveState('hidden');
        }

        // Scroll ke atas -> tampilkan navbar dan pertahankan blur selama bukan di paling atas
        else if (scrollDelta < -14) {
            navbar.classList.remove('fqh-nav-hidden');
            navbar.classList.add('fqh-nav-scrolled');
            scrollDelta = 0;
            saveState('visible');
        }
    }

    syncNavbarOnLoad();
    window.addEventListener('DOMContentLoaded', syncNavbarOnLoad, { once: true });
    window.addEventListener('load', syncNavbarOnLoad, { once: true });
    window.addEventListener('pageshow', syncNavbarOnLoad);

    const finishRestore = () => {
        if (!isRestoring) return;
        isRestoring = false;
        lastScrollY = window.scrollY;
        scrollDelta = 0;
    };

    setTimeout(finishRestore, 180);
    window.addEventListener('wheel', finishRestore, { passive: true, once: true });
    window.addEventListener('touchmove', finishRestore, { passive: true, once: true });

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });

    desktop.addEventListener('change', syncNavbarOnLoad);

})();

/* NEWSLETTER */

const newsletterForm =
    document.getElementById("newsletterForm");

const newsletterMessage =
    document.getElementById("newsletterMessage");

if (newsletterForm) {

    newsletterForm.addEventListener("submit", function(event) {

        event.preventDefault();

        newsletterMessage.textContent =
            "Thank you for your interest in Fqh Studio!";

        newsletterForm.reset();

    });

}


/* CONSOLE */

console.log(
    "%c FQH STUDIO ",
    "background:#171717;color:#fff;padding:10px;font-size:16px;"
);

console.log("Website successfully initialized.");

/* =================================================
   FQH STUDIO — INTERACTIVE FLUID FOOTER WORDMARK
================================================= */

(() => {
    'use strict';

    const wrap = document.querySelector('.fqh-footer-wordmark-wrap');
    const wordmark = wrap?.querySelector('.fqh-footer-wordmark');

    if (!wrap || !wordmark) return;

    // Pastikan teks tetap diam saat diklik (tidak ke index.html / scroll ke atas)
    wordmark.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
    }, true);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    // ==========================================
    // KONFIGURASI EFEK (LEKUKAN + WARNA SEARAH KURSOR)
    // ==========================================
    const CONFIG = {
        colorMode: true,          // true = Lekukan + Warna searah kursor, false = Lekukan monokrom polos (seperti video)
        warpGain: 1.15,          // Kekuatan tarikan lekukan huruf (1.1 - 2.0)
        curlStrength: 0.95,       // Tingkat pusaran S-curve pada lipatan huruf
        brushRadius: 3.4,         // Ukuran kuas cairan
        forceScale: 1.15,         // Respons kecepatan terhadap gerakan kursor
        velDecay: 0.91,           // Redaman momentum arus
        elasticReturn: 0.952,     // Kecepatan huruf kembali lurus/utuh ke bentuk semula (0.93 - 0.97)
        dyeDecay: 0.952           // Kecepatan warna memudar (sinkron dengan kembalinya lekukan)
    };

    const canvas = document.createElement('canvas');
    canvas.className = 'fqh-fluid-wordmark-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    wrap.appendChild(canvas);

    const gl =
        canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false }) ||
        canvas.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: false });

    if (!gl) {
        canvas.remove();
        return;
    }

    // ==========================================
    // WEBGL SHADER (DISPLACEMENT WARP + ANTI-ALIAS TAJAM)
    // ==========================================
    const vsSource = `
        attribute vec2 aPos;
        varying vec2 vUv;
        void main() {
            vUv = aPos * 0.5 + 0.5;
            gl_Position = vec4(aPos, 0.0, 1.0);
        }
    `;

    const fsSource = `
        precision highp float;
        varying vec2 vUv;

        uniform sampler2D uTextTex;
        uniform sampler2D uFluidTex;
        uniform vec3 uTextColor;
        uniform float uMaxDisp;
        uniform bool uColorMode;

        vec3 hsv2rgb(vec3 c) {
            vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
            vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
            return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        void main() {
            vec4 fluid = texture2D(uFluidTex, vUv);

            // Decode displacement dari center 128/255 (kondisi diam = 0.0 presisi)
            vec2 disp = ((fluid.rg * 255.0 - 128.0) / 127.0) * uMaxDisp;
            float dye = fluid.b;
            float hue = fluid.a;

            // Tarik koordinat teks searah pergeseran fluida
            vec2 uv = clamp(vUv - disp, vec2(0.001), vec2(0.999));

            // Pertahankan tepi lipatan huruf tetap tajam seperti vektor
            float rawAlpha = texture2D(uTextTex, uv).a;
            float alpha = smoothstep(0.22, 0.78, rawAlpha);

            if (alpha < 0.005) {
                gl_FragColor = vec4(0.0);
                return;
            }

            vec3 finalColor = uTextColor;

            if (uColorMode) {
                // Warna mengalir menyatu di dalam lipatan lekukan yang sama
                vec3 ribbonColor = hsv2rgb(vec3(hue, 0.62, 1.0));
                float core = smoothstep(0.38, 1.0, dye);
                ribbonColor = mix(ribbonColor, vec3(1.0), core * 0.68);

                float mixAmt = smoothstep(0.03, 0.58, dye);
                finalColor = mix(uTextColor, ribbonColor, mixAmt);
            }

            gl_FragColor = vec4(finalColor, alpha);
        }
    `;

    function compileShader(type, src) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        return shader;
    }

    const program = gl.createProgram();
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(program);
    gl.useProgram(program);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPosLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    const uTextTexLoc = gl.getUniformLocation(program, 'uTextTex');
    const uFluidTexLoc = gl.getUniformLocation(program, 'uFluidTex');
    const uTextColorLoc = gl.getUniformLocation(program, 'uTextColor');
    const uMaxDispLoc = gl.getUniformLocation(program, 'uMaxDisp');
    const uColorModeLoc = gl.getUniformLocation(program, 'uColorMode');

    // ==========================================
    // TEXTURE TEKS RESOLUSI TINGGI (1:1 DENGAN CSS)
    // ==========================================
    const textCanvas = document.createElement('canvas');
    const textCtx = textCanvas.getContext('2d');
    const textTexture = gl.createTexture();
    let baseRgb = [0.09, 0.09, 0.09];
    let canvasAspect = 4.0;

    function parseRgbColor(cssColor) {
        const m = cssColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
        if (!m) return [0.09, 0.09, 0.09];
        return [
            parseInt(m[1], 10) / 255,
            parseInt(m[2], 10) / 255,
            parseInt(m[3], 10) / 255
        ];
    }

    function updateTextTexture() {
        wrap.classList.remove('fqh-fluid-ready');
        const cs = window.getComputedStyle(wordmark);
        baseRgb = parseRgbColor(cs.color);

        const canvasRect = canvas.getBoundingClientRect();
        const textRect = wordmark.getBoundingClientRect();
        wrap.classList.add('fqh-fluid-ready');

        if (!canvasRect.width || !canvasRect.height) return;

        canvasAspect = canvasRect.width / canvasRect.height;

        const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2.5);
        const w = Math.max(1, Math.round(canvasRect.width * dpr));
        const h = Math.max(1, Math.round(canvasRect.height * dpr));

        canvas.width = w;
        canvas.height = h;
        textCanvas.width = w;
        textCanvas.height = h;
        gl.viewport(0, 0, w, h);

        const rawText = wordmark.textContent.trim() || 'FQHSTD';
        const label = cs.textTransform === 'uppercase' ? rawText.toUpperCase() : rawText;

        const fontSize = (parseFloat(cs.fontSize) || 120) * dpr;
        const fontWeight = cs.fontWeight || '700';
        const fontStyle = cs.fontStyle || 'normal';
        const fontFamily = cs.fontFamily || "'DM Sans', sans-serif";

        textCtx.clearRect(0, 0, w, h);
        textCtx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
        textCtx.fillStyle = '#ffffff';
        textCtx.textAlign = 'center';
        textCtx.textBaseline = 'middle';

        if ('letterSpacing' in textCtx && cs.letterSpacing && cs.letterSpacing !== 'normal') {
            const ls = parseFloat(cs.letterSpacing);
            if (!Number.isNaN(ls)) {
                textCtx.letterSpacing = `${ls * dpr}px`;
            }
        }

        const cx = ((textRect.left - canvasRect.left) + textRect.width * 0.5) * dpr;
        const cy = ((textRect.top - canvasRect.top) + textRect.height * 0.5) * dpr;

        textCtx.fillText(label, cx, cy);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textTexture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    }

    // ==========================================
    // SOLVER NAVIER-STOKES + DISPLACEMENT ADVECTION
    // ==========================================
    const NX = 220;
    const NY = 64;
    const SIZE = NX * NY;
    const MAX_DISP = 0.34;

    let vx = new Float32Array(SIZE);
    let vy = new Float32Array(SIZE);
    let vx0 = new Float32Array(SIZE);
    let vy0 = new Float32Array(SIZE);
    let p = new Float32Array(SIZE);
    let div = new Float32Array(SIZE);
    let curlArr = new Float32Array(SIZE);

    // Medan pergeseran kumulatif agar huruf tergulung membentuk pita S-curve
    let dispX = new Float32Array(SIZE);
    let dispY = new Float32Array(SIZE);
    let dispX0 = new Float32Array(SIZE);
    let dispY0 = new Float32Array(SIZE);

    let dye = new Float32Array(SIZE);
    let dye0 = new Float32Array(SIZE);
    let hueGrid = new Float32Array(SIZE);
    let hueGrid0 = new Float32Array(SIZE);

    const fluidBytes = new Uint8Array(SIZE * 4);
    for (let i = 0; i < SIZE; i++) {
        fluidBytes[i * 4 + 0] = 128;
        fluidBytes[i * 4 + 1] = 128;
        fluidBytes[i * 4 + 2] = 0;
        fluidBytes[i * 4 + 3] = 210;
    }

    const fluidTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fluidTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NX, NY, 0, gl.RGBA, gl.UNSIGNED_BYTE, fluidBytes);

    function setBoundary(b, x) {
        for (let i = 1; i < NX - 1; i++) {
            x[i] = b === 2 ? -x[i + NX] : x[i + NX];
            x[i + (NY - 1) * NX] = b === 2 ? -x[i + (NY - 2) * NX] : x[i + (NY - 2) * NX];
        }
        for (let j = 1; j < NY - 1; j++) {
            x[j * NX] = b === 1 ? -x[1 + j * NX] : x[1 + j * NX];
            x[(NX - 1) + j * NX] = b === 1 ? -x[(NX - 2) + j * NX] : x[(NX - 2) + j * NX];
        }
    }

    function applyVorticity(u, v, dt) {
        for (let j = 1; j < NY - 1; j++) {
            for (let i = 1; i < NX - 1; i++) {
                const idx = i + j * NX;
                const du_dy = (u[idx + NX] - u[idx - NX]) * 0.5;
                const dv_dx = (v[idx + 1] - v[idx - 1]) * 0.5;
                curlArr[idx] = dv_dx - du_dy;
            }
        }
        for (let j = 2; j < NY - 2; j++) {
            for (let i = 2; i < NX - 2; i++) {
                const idx = i + j * NX;
                const dx = Math.abs(curlArr[idx + 1]) - Math.abs(curlArr[idx - 1]);
                const dy = Math.abs(curlArr[idx + NX]) - Math.abs(curlArr[idx - NX]);
                const len = Math.hypot(dx, dy) + 1e-5;
                const c = curlArr[idx];
                u[idx] += (dy / len) * c * CONFIG.curlStrength * dt;
                v[idx] -= (dx / len) * c * CONFIG.curlStrength * dt;
            }
        }
    }

    function project(u, v, pArr, divArr) {
        for (let j = 1; j < NY - 1; j++) {
            for (let i = 1; i < NX - 1; i++) {
                const idx = i + j * NX;
                divArr[idx] = -0.5 * (
                    (u[idx + 1] - u[idx - 1]) / NX +
                    (v[idx + NX] - v[idx - NX]) / NY
                );
                pArr[idx] = 0;
            }
        }
        setBoundary(0, divArr);
        setBoundary(0, pArr);

        for (let k = 0; k < 10; k++) {
            for (let j = 1; j < NY - 1; j++) {
                for (let i = 1; i < NX - 1; i++) {
                    const idx = i + j * NX;
                    pArr[idx] = (
                        divArr[idx] +
                        pArr[idx - 1] + pArr[idx + 1] +
                        pArr[idx - NX] + pArr[idx + NX]
                    ) * 0.25;
                }
            }
            setBoundary(0, pArr);
        }

        for (let j = 1; j < NY - 1; j++) {
            for (let i = 1; i < NX - 1; i++) {
                const idx = i + j * NX;
                u[idx] -= 0.5 * NX * (pArr[idx + 1] - pArr[idx - 1]);
                v[idx] -= 0.5 * NY * (pArr[idx + NX] - pArr[idx - NX]);
            }
        }
        setBoundary(1, u);
        setBoundary(2, v);
    }

    function advect(b, d, d0, u, v, dt) {
        const dtX = dt * (NX - 2);
        const dtY = dt * (NY - 2);

        for (let j = 1; j < NY - 1; j++) {
            for (let i = 1; i < NX - 1; i++) {
                const idx = i + j * NX;
                let x = i - dtX * u[idx];
                let y = j - dtY * v[idx];

                if (x < 0.5) x = 0.5;
                if (x > NX - 1.5) x = NX - 1.5;
                if (y < 0.5) y = 0.5;
                if (y > NY - 1.5) y = NY - 1.5;

                const i0 = x | 0;
                const i1 = i0 + 1;
                const j0 = y | 0;
                const j1 = j0 + 1;

                const s1 = x - i0;
                const s0 = 1.0 - s1;
                const t1 = y - j0;
                const t0 = 1.0 - t1;

                d[idx] =
                    s0 * (t0 * d0[i0 + j0 * NX] + t1 * d0[i0 + j1 * NX]) +
                    s1 * (t0 * d0[i1 + j0 * NX] + t1 * d0[i1 + j1 * NX]);
            }
        }
        setBoundary(b, d);
    }

    // ==========================================
    // INTERAKSI HANYA DI AREA TEKS FQHSTD
    // ==========================================
    let currentHue = 0.78;
    let isIdle = true;
    let rafId = 0;

    function addImpulse(normX, normY, forceX, forceY, hueVal) {
        const gx = normX * (NX - 1);
        const gy = normY * (NY - 1);
        const r = CONFIG.brushRadius;
        const r2 = r * r;

        const minX = Math.max(1, Math.floor(gx - r * 2.4));
        const maxX = Math.min(NX - 2, Math.ceil(gx + r * 2.4));
        const minY = Math.max(1, Math.floor(gy - r * 2.4));
        const maxY = Math.min(NY - 2, Math.ceil(gy + r * 2.4));

        for (let j = minY; j <= maxY; j++) {
            for (let i = minX; i <= maxX; i++) {
                const dx = i - gx;
                const dy = j - gy;
                const d2 = dx * dx + dy * dy;
                if (d2 > r2 * 5.5) continue;

                const w = Math.exp(-d2 / r2);
                const idx = i + j * NX;

                vx[idx] = Math.max(-1.6, Math.min(1.6, vx[idx] + forceX * w));
                vy[idx] = Math.max(-1.6, Math.min(1.6, vy[idx] + forceY * w));

                // Warna dan lekukan diberi dorongan di titik & arah yang sama
                dye[idx] = Math.min(1.15, dye[idx] + w * 0.72);
                if (w > 0.15) {
                    hueGrid[idx] = hueVal;
                }
            }
        }

        if (isIdle) {
            isIdle = false;
            if (!rafId) rafId = requestAnimationFrame(loop);
        }
    }

    const pointer = { x: 0, y: 0, inside: false };

    function isNearText(clientX, clientY) {
        const tr = wordmark.getBoundingClientRect();
        const pad = 10;
        return (
            clientX >= tr.left - pad &&
            clientX <= tr.right + pad &&
            clientY >= tr.top - pad &&
            clientY <= tr.bottom + pad
        );
    }

    function onPointerMove(e) {
        if (!isNearText(e.clientX, e.clientY)) {
            pointer.inside = false;
            return;
        }

        const cr = canvas.getBoundingClientRect();
        if (!cr.width || !cr.height) return;

        // Koordinat ternormalisasi [0..1] dengan Y bawah=0, atas=1 (searah WebGL)
        const nx = (e.clientX - cr.left) / cr.width;
        const ny = 1.0 - (e.clientY - cr.top) / cr.height;

        if (!pointer.inside) {
            pointer.x = nx;
            pointer.y = ny;
            pointer.inside = true;
            return;
        }

        const dx = nx - pointer.x;
        const dy = ny - pointer.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.0004) {
            // Kompensasi aspek rasio agar gerakan vertikal & horizontal seimbang
            const aspectBoostY = Math.min(3.2, Math.max(1.0, canvasAspect * 0.65));
            const steps = Math.min(14, Math.max(1, Math.ceil(dist * 110)));

            const fx = Math.max(-1.1, Math.min(1.1, dx * CONFIG.forceScale * 26));
            const fy = Math.max(-1.1, Math.min(1.1, dy * aspectBoostY * CONFIG.forceScale * 26));

            for (let s = 1; s <= steps; s++) {
                const t = s / steps;
                currentHue = (currentHue + 0.0032) % 1.0;
                addImpulse(
                    pointer.x + dx * t,
                    pointer.y + dy * t,
                    fx,
                    fy,
                    currentHue
                );
            }
        }

        pointer.x = nx;
        pointer.y = ny;
    }

    // Riak pusaran lembut saat teks diklik/di-tap tanpa pindah halaman
    function onPointerDown(e) {
        if (!isNearText(e.clientX, e.clientY)) return;
        const cr = canvas.getBoundingClientRect();
        if (!cr.width || !cr.height) return;

        const nx = (e.clientX - cr.left) / cr.width;
        const ny = 1.0 - (e.clientY - cr.top) / cr.height;
        pointer.x = nx;
        pointer.y = ny;
        pointer.inside = true;

        addImpulse(nx - 0.015, ny, -0.45, 0.55, currentHue);
        addImpulse(nx + 0.015, ny, 0.45, -0.55, (currentHue + 0.08) % 1.0);
    }

    wordmark.addEventListener('pointermove', onPointerMove, { passive: true });
    wordmark.addEventListener('pointerdown', onPointerDown, { passive: true });
    wordmark.addEventListener('pointerleave', () => { pointer.inside = false; });

    // ==========================================
    // RENDER & STEP LOOP
    // ==========================================
    function drawScene() {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textTexture);
        gl.uniform1i(uTextTexLoc, 0);

        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, fluidTexture);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RGBA, gl.UNSIGNED_BYTE, fluidBytes);
        gl.uniform1i(uFluidTexLoc, 1);

        gl.uniform3f(uTextColorLoc, baseRgb[0], baseRgb[1], baseRgb[2]);
        gl.uniform1f(uMaxDispLoc, MAX_DISP);
        gl.uniform1i(uColorModeLoc, CONFIG.colorMode ? 1 : 0);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function loop() {
        rafId = 0;
        if (document.hidden) return;

        const dt = 0.016;

        // 1. Update kecepatan fluida incompressible
        [vx, vx0] = [vx0, vx];
        [vy, vy0] = [vy0, vy];
        advect(1, vx, vx0, vx0, vy0, dt);
        advect(2, vy, vy0, vx0, vy0, dt);
        applyVorticity(vx, vy, dt);
        project(vx, vy, p, div);

        // 2. Gulung medan pergeseran (displacement) oleh kecepatan fluida
        [dispX, dispX0] = [dispX0, dispX];
        [dispY, dispY0] = [dispY0, dispY];
        advect(0, dispX, dispX0, vx, vy, dt);
        advect(0, dispY, dispY0, vx, vy, dt);

        // 3. Gulung dye & hue menggunakan kecepatan fluida yang sama persis
        [dye, dye0] = [dye0, dye];
        [hueGrid, hueGrid0] = [hueGrid0, hueGrid];
        advect(0, dye, dye0, vx, vy, dt);
        advect(0, hueGrid, hueGrid0, vx, vy, dt);

        // 4. Akumulasi dorongan + pelenturan kembali ke bentuk awal
        let maxEnergy = 0;
        for (let i = 0; i < SIZE; i++) {
            let u = vx[i] * CONFIG.velDecay;
            let v = vy[i] * CONFIG.velDecay;

            let dx = (dispX[i] + u * dt * CONFIG.warpGain) * CONFIG.elasticReturn;
            let dy = (dispY[i] + v * dt * CONFIG.warpGain) * CONFIG.elasticReturn;
            let d = dye[i] * CONFIG.dyeDecay;

            dx = Math.max(-MAX_DISP, Math.min(MAX_DISP, dx));
            dy = Math.max(-MAX_DISP, Math.min(MAX_DISP, dy));

            if (Math.abs(u) < 0.0005) u = 0;
            if (Math.abs(v) < 0.0005) v = 0;
            if (Math.abs(dx) < 0.0004) dx = 0;
            if (Math.abs(dy) < 0.0004) dy = 0;
            if (d < 0.001) d = 0;

            vx[i] = u;
            vy[i] = v;
            dispX[i] = dx;
            dispY[i] = dy;
            dye[i] = d;

            const e = Math.abs(u) + Math.abs(v) + Math.abs(dx) + Math.abs(dy) + d;
            if (e > maxEnergy) maxEnergy = e;

            const o = i * 4;
            fluidBytes[o + 0] = Math.round((dx / MAX_DISP) * 127 + 128);
            fluidBytes[o + 1] = Math.round((dy / MAX_DISP) * 127 + 128);
            fluidBytes[o + 2] = Math.round(Math.min(1, d) * 255);
            fluidBytes[o + 3] = Math.round((hueGrid[i] % 1) * 255);
        }

        drawScene();

        if (maxEnergy > 0) {
            rafId = requestAnimationFrame(loop);
        } else {
            isIdle = true;
        }
    }

    function init() {
        updateTextTexture();
        drawScene();
    }

    init();
    document.fonts?.ready.then(init);

    if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(init);
        ro.observe(wrap);
    } else {
        window.addEventListener('resize', init, { passive: true });
    }
})();

/* =================================================
   FQH STUDIO — EDITORIAL ABOUT PARALLAX & FRAME
================================================= */

(() => {
    'use strict';

    const statement = document.querySelector('body.fqh-home .statement');
    const imageWrap = statement?.querySelector('.statement-image');
    const img = imageWrap?.querySelector('img');

    if (!statement || !imageWrap || !img) return;

    // Bungkus gambar dengan frame lookbook + caption kaca buram tanpa ubah HTML
    let frame = imageWrap.querySelector('.fqh-lookbook-frame');
    if (!frame) {
        frame = document.createElement('div');
        frame.className = 'fqh-lookbook-frame';

        img.parentNode.insertBefore(frame, img);
        frame.appendChild(img);

        const caption = document.createElement('div');
        caption.className = 'fqh-lookbook-caption';
        caption.innerHTML = `
            <span>LOOKBOOK &mdash; ISSUE 01</span>
            <span>JAKARTA STUDIO</span>
        `;
        frame.appendChild(caption);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) {
        statement.classList.add('fqh-about-visible');
        return;
    }

    // Curtain reveal saat masuk viewport
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        statement.classList.add('fqh-about-visible');
                        io.disconnect();
                    }
                });
            },
            { threshold: 0.16 }
        );
        io.observe(statement);
    } else {
        statement.classList.add('fqh-about-visible');
    }

    // Parallax halus saat scroll + respons kursor lembut di desktop
    let targetMx = 0;
    let targetMy = 0;
    let currentMx = 0;
    let currentMy = 0;
    let currentPy = 0;
    let isHovered = false;
    let isInViewport = false;
    let rafId = 0;

    function computeTargetParallax() {
        const rect = frame.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        // Nilai -1 (bawah layar) sampai +1 (atas layar)
        const progress = ((rect.top + rect.height * 0.5) - vh * 0.5) / (vh * 0.7);
        const clamped = Math.max(-1, Math.min(1, progress));
        return clamped * 26; // Pergeseran vertikal maksimal 26px
    }

    function tick() {
        rafId = 0;

        const targetPy = computeTargetParallax();
        currentPy += (targetPy - currentPy) * 0.12;
        currentMx += (targetMx - currentMx) * 0.1;
        currentMy += (targetMy - currentMy) * 0.1;

        const scale = isHovered ? 1.15 : 1.11;

        frame.style.setProperty('--about-py', `${currentPy.toFixed(2)}px`);
        frame.style.setProperty('--about-mx', `${currentMx.toFixed(2)}px`);
        frame.style.setProperty('--about-my', `${currentMy.toFixed(2)}px`);
        frame.style.setProperty('--about-scale', scale.toFixed(3));

        const stillMoving =
            Math.abs(targetPy - currentPy) > 0.05 ||
            Math.abs(targetMx - currentMx) > 0.05 ||
            Math.abs(targetMy - currentMy) > 0.05;

        if (isInViewport || stillMoving) {
            rafId = requestAnimationFrame(tick);
        }
    }

    function wake() {
        if (!rafId) rafId = requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
        const viewObserver = new IntersectionObserver(
            (entries) => {
                isInViewport = entries[0]?.isIntersecting ?? false;
                if (isInViewport) wake();
            },
            { rootMargin: '120px 0px' }
        );
        viewObserver.observe(statement);
    } else {
        isInViewport = true;
    }

    frame.addEventListener('pointermove', (e) => {
        if (window.innerWidth <= 600) return;
        const rect = frame.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetMx = -nx * 14;
        targetMy = -ny * 14;
        isHovered = true;
        wake();
    }, { passive: true });

    frame.addEventListener('pointerleave', () => {
        targetMx = 0;
        targetMy = 0;
        isHovered = false;
        wake();
    });

    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });
    wake();
})();

/* =================================================
   FQH STUDIO — ARCHIVE INDEX & MAGNETIC MICRO-UI
================================================= */

(() => {
    'use strict';

    if (!document.body.classList.contains('fqh-home')) return;

    // 1. Tambahkan nomor seri arsip otomatis (01, 02, dst.) pada kartu produk
    const productImages = document.querySelectorAll('.product-grid .product-card .product-image');
    productImages.forEach((box, idx) => {
        if (box.querySelector('.fqh-card-index')) return;
        const badge = document.createElement('span');
        badge.className = 'fqh-card-index';
        badge.textContent = String(idx + 1).padStart(2, '0');
        box.appendChild(badge);
    });

    // 2. Efek magnet halus pada tombol CTA utama di desktop
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const magneticTargets = document.querySelectorAll(
        'body.fqh-home .hero-cta, body.fqh-home .statement-link, body.fqh-home .newsletter button'
    );

    magneticTargets.forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            if (window.innerWidth <= 600) return;
            const rect = el.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.18;
            const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.24;
            el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });

        el.addEventListener('pointerleave', () => {
            el.style.transform = '';
        });
    });
})();

/* =================================================
   FQH STUDIO — KINETIC TYPOGRAPHIC DISPATCH & LENS
================================================= */

(() => {
    'use strict';

    const newsletter = document.querySelector('body.fqh-home .newsletter');
    if (!newsletter || newsletter.querySelector('.fqh-dispatch-typo-bg')) return;

    // 1. Layer Kabut Blur Khusus Background Ocean (Layer 0)
    const blurVeil = document.createElement('div');
    blurVeil.className = 'fqh-dispatch-blur-veil';
    blurVeil.setAttribute('aria-hidden', 'true');

    // 2. Cincin Optik Lensa Transparan (Layer 1)
    const lensRing = document.createElement('div');
    lensRing.className = 'fqh-dispatch-lens-ring';
    lensRing.setAttribute('aria-hidden', 'true');

    // 3. Layer Tipografi Raksasa Tajam di Sekeliling Dispatch (Layer 1)
    const typoBg = document.createElement('div');
    typoBg.className = 'fqh-dispatch-typo-bg';
    typoBg.setAttribute('aria-hidden', 'true');
    typoBg.innerHTML = `
        <div class="fqh-dispatch-typo-row row-top">
            <span>FQH STUDIO</span>
            <span>&mdash;</span>
            <span>PRIVATE DISPATCH</span>
            <span>&mdash;</span>
            <span>ARCHIVE 01</span>
        </div>
        <div class="fqh-dispatch-typo-row row-bottom">
            <span>Editorial</span>
            <span>&bull;</span>
            <span>Limited Drops</span>
            <span>&bull;</span>
            <span>Jakarta</span>
            <span>&bull;</span>
            <span>Lookbook</span>
        </div>
    `;

    newsletter.insertBefore(typoBg, newsletter.firstChild);
    newsletter.insertBefore(lensRing, typoBg);
    newsletter.insertBefore(blurVeil, lensRing);

    // 4. Penanda indeks di atas eyebrow tanpa mengganggu animasi reveal bawaan
    const eyebrow = newsletter.querySelector(':scope > .eyebrow');
    if (eyebrow && !newsletter.querySelector('.fqh-dispatch-kicker')) {
        const kicker = document.createElement('span');
        kicker.className = 'fqh-dispatch-kicker';
        kicker.textContent = '02  /  PRIVATE DISPATCH';
        newsletter.insertBefore(kicker, eyebrow);
    }

    // 5. Catatan arsip di bawah form
    if (!newsletter.querySelector('.fqh-dispatch-footnote')) {
        const footnote = document.createElement('div');
        footnote.className = 'fqh-dispatch-footnote';
        footnote.innerHTML = `
            <span>LIMITED DROPS &amp; ARCHIVE ACCESS</span>
            <span>&bull;</span>
            <span>JAKARTA STUDIO</span>
        `;
        newsletter.appendChild(footnote);
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const topRow = typoBg.querySelector('.row-top');
    const bottomRow = typoBg.querySelector('.row-bottom');

    // 6. Animasi Lensa Transparan Bulat Mengikuti Mouse & Membesar Saat Klik/Tap
    let targetX = newsletter.clientWidth * 0.5;
    let targetY = newsletter.clientHeight * 0.5;
    let currentX = targetX;
    let currentY = targetY;
    let targetR = 0;
    let currentR = 0;
    let isHovered = false;
    let isPressed = false;
    let lensRaf = 0;
    let touchCloseTimer = 0;

    function renderLens() {
        lensRaf = 0;

        currentX += (targetX - currentX) * 0.16;
        currentY += (targetY - currentY) * 0.16;
        currentR += (targetR - currentR) * 0.14;

        const opacity = Math.min(1, currentR / 70);

        newsletter.style.setProperty('--lens-x', `${currentX.toFixed(1)}px`);
        newsletter.style.setProperty('--lens-y', `${currentY.toFixed(1)}px`);
        newsletter.style.setProperty('--lens-r', `${currentR.toFixed(1)}px`);
        newsletter.style.setProperty('--lens-opacity', opacity.toFixed(2));

        const stillMoving =
            Math.abs(targetX - currentX) > 0.3 ||
            Math.abs(targetY - currentY) > 0.3 ||
            Math.abs(targetR - currentR) > 0.3;

        if (stillMoving || currentR > 0.5) {
            lensRaf = requestAnimationFrame(renderLens);
        }
    }

    function wakeLens() {
        if (!lensRaf) lensRaf = requestAnimationFrame(renderLens);
    }

    function updatePointerCoords(e) {
        const rect = newsletter.getBoundingClientRect();
        targetX = e.clientX - rect.left;
        targetY = e.clientY - rect.top;
    }

    newsletter.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        isHovered = true;
        updatePointerCoords(e);
        currentX = targetX;
        currentY = targetY;
        targetR = isPressed ? 215 : 135;
        wakeLens();
    }, { passive: true });

    newsletter.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        isHovered = true;
        updatePointerCoords(e);
        targetR = isPressed ? 215 : 135;
        wakeLens();
    }, { passive: true });

    newsletter.addEventListener('pointerdown', (e) => {
        updatePointerCoords(e);
        if (e.pointerType !== 'mouse') {
            currentX = targetX;
            currentY = targetY;
            targetR = 145;
            clearTimeout(touchCloseTimer);
            touchCloseTimer = setTimeout(() => {
                targetR = 0;
                wakeLens();
            }, 2200);
        } else {
            isPressed = true;
            targetR = 215;
        }
        wakeLens();
    }, { passive: true });

    window.addEventListener('pointerup', (e) => {
        if (e.pointerType !== 'mouse' || !isPressed) return;
        isPressed = false;
        targetR = isHovered ? 135 : 0;
        wakeLens();
    }, { passive: true });

    newsletter.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        isHovered = false;
        isPressed = false;
        targetR = 0;
        wakeLens();
    }, { passive: true });

    // 7. Kinetic scroll drift untuk tipografi latar belakang
    let scrollRaf = 0;
    function updateKineticType() {
        scrollRaf = 0;
        const rect = newsletter.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        if (rect.bottom < -120 || rect.top > vh + 120) return;

        const progress = ((rect.top + rect.height * 0.5) - vh * 0.5) / vh;
        const clamped = Math.max(-1, Math.min(1, progress));

        if (topRow) {
            topRow.style.setProperty('--typo-shift-top', `${(-4 + clamped * 6.5).toFixed(2)}%`);
        }
        if (bottomRow) {
            bottomRow.style.setProperty('--typo-shift-bottom', `${(4 - clamped * 6.5).toFixed(2)}%`);
        }
    }

    function onScroll() {
        if (!scrollRaf) scrollRaf = requestAnimationFrame(updateKineticType);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateKineticType();
})();

/* =================================================
   FQH STUDIO — OPTICAL COLLECTION LOUPE & TAP REVEAL
================================================= */

(() => {
    'use strict';

    if (!document.body.classList.contains('fqh-home')) return;

    const cards = document.querySelectorAll('.product-grid .product-card');
    if (!cards.length) return;

    const isMobileViewport = () => window.innerWidth <= 600;

    cards.forEach((card) => {
        const imageBox = card.querySelector('.product-image');
        const origImg = imageBox?.querySelector('img:not(.fqh-sharp-reveal)');
        if (!imageBox || !origImg || imageBox.dataset.fqhLoupeInit === '1') return;

        imageBox.dataset.fqhLoupeInit = '1';

        // 1. Duplikasi layer gambar tajam di atas gambar blur (tanpa ID ganda)
        const sharpImg = origImg.cloneNode(false);
        sharpImg.removeAttribute('id');
        sharpImg.classList.add('fqh-sharp-reveal');
        sharpImg.setAttribute('aria-hidden', 'true');
        origImg.insertAdjacentElement('afterend', sharpImg);

        // Sinkronkan jika gambar asli menggunakan lazy-load
        origImg.addEventListener('load', () => {
            if (origImg.currentSrc || origImg.src) {
                sharpImg.src = origImg.currentSrc || origImg.src;
            }
        });

        // 2. Cincin optik untuk mode desktop
        const ring = document.createElement('div');
        ring.className = 'fqh-loupe-ring';
        ring.setAttribute('aria-hidden', 'true');
        imageBox.appendChild(ring);

        // 3. Label status editorial otomatis (Desktop vs Mobile)
        const cue = document.createElement('span');
        cue.className = 'fqh-reveal-cue';
        cue.textContent = isMobileViewport() ? 'TAP TO REVEAL' : 'HOVER TO INSPECT';
        imageBox.appendChild(cue);

        // 4. Blokir redirect ke produk saat gambar diklik (kecuali tombol panah ↗ & judul produk)
        card.addEventListener('click', (e) => {
            if (e.target.closest('.product-arrow') || e.target.closest('.product-meta')) {
                return;
            }
            if (e.target.closest('.product-image')) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);

        // 5. Logika interaksi Desktop (Lensa Bulat) & Mobile (Tap Full Reveal)
        let targetX = imageBox.clientWidth * 0.5;
        let targetY = imageBox.clientHeight * 0.5;
        let currentX = targetX;
        let currentY = targetY;
        let targetR = 0;
        let currentR = 0;
        let isHovered = false;
        let isPressed = false;
        let rafId = 0;

        function renderDesktopLoupe() {
            rafId = 0;
            if (imageBox.classList.contains('fqh-touch-mode')) return;

            currentX += (targetX - currentX) * 0.18;
            currentY += (targetY - currentY) * 0.18;
            currentR += (targetR - currentR) * 0.16;

            const opacity = Math.min(1, currentR / 45);

            imageBox.style.setProperty('--loupe-x', `${currentX.toFixed(1)}px`);
            imageBox.style.setProperty('--loupe-y', `${currentY.toFixed(1)}px`);
            imageBox.style.setProperty('--loupe-r', `${currentR.toFixed(1)}px`);
            imageBox.style.setProperty('--loupe-opacity', opacity.toFixed(2));

            const moving =
                Math.abs(targetX - currentX) > 0.25 ||
                Math.abs(targetY - currentY) > 0.25 ||
                Math.abs(targetR - currentR) > 0.25;

            if (moving || currentR > 0.5) {
                rafId = requestAnimationFrame(renderDesktopLoupe);
            }
        }

        function wakeLoupe() {
            if (!rafId) rafId = requestAnimationFrame(renderDesktopLoupe);
        }

        function updatePos(e) {
            const rect = imageBox.getBoundingClientRect();
            targetX = e.clientX - rect.left;
            targetY = e.clientY - rect.top;
        }

        // Desktop Mouse Hover & Press
        imageBox.addEventListener('pointerenter', (e) => {
            if (e.pointerType !== 'mouse' || isMobileViewport()) return;
            imageBox.classList.remove('fqh-touch-mode', 'is-revealed');
            imageBox.classList.add('is-inspecting');
            isHovered = true;
            updatePos(e);
            currentX = targetX;
            currentY = targetY;
            targetR = isPressed ? 130 : 92;
            wakeLoupe();
        }, { passive: true });

        imageBox.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' || isMobileViewport()) return;
            isHovered = true;
            updatePos(e);
            targetR = isPressed ? 130 : 92;
            wakeLoupe();
        }, { passive: true });

        imageBox.addEventListener('pointerdown', (e) => {
            if (e.target.closest('.product-arrow')) return;

            const rect = imageBox.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;

            // Mode Mobile / Layar Sentuh: Tap langsung membuka full tajam (dan tap lagi untuk blur)
            if (e.pointerType !== 'mouse' || isMobileViewport()) {
                imageBox.classList.add('fqh-touch-mode');
                imageBox.classList.remove('is-inspecting');
                imageBox.style.setProperty('--loupe-x', `${px.toFixed(1)}px`);
                imageBox.style.setProperty('--loupe-y', `${py.toFixed(1)}px`);
                imageBox.style.setProperty('--loupe-opacity', '0');
                imageBox.classList.toggle('is-revealed');
                return;
            }

            // Mode Desktop: Klik memperbesar radius lensa sementara
            isPressed = true;
            targetX = px;
            targetY = py;
            targetR = 130;
            wakeLoupe();
        }, { passive: true });

        window.addEventListener('pointerup', (e) => {
            if (e.pointerType !== 'mouse' || !isPressed) return;
            isPressed = false;
            targetR = isHovered ? 92 : 0;
            wakeLoupe();
        }, { passive: true });

        imageBox.addEventListener('pointerleave', (e) => {
            if (e.pointerType !== 'mouse') return;
            isHovered = false;
            isPressed = false;
            imageBox.classList.remove('is-inspecting');
            targetR = 0;
            wakeLoupe();
        }, { passive: true });
    });

    // Perbarui label cue saat resize layar
    window.addEventListener('resize', () => {
        const mobile = isMobileViewport();
        document.querySelectorAll('.product-grid .product-card .fqh-reveal-cue').forEach((el) => {
            el.textContent = mobile ? 'TAP TO REVEAL' : 'HOVER TO INSPECT';
        });
    }, { passive: true });
})();

/* ================================================= */
/* FQH STUDIO — PRELOADER & PARTICLES GENERATOR      */
/* ================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById("fqhPreloader");
    if (!preloader) return;

    // Generate Floating Star Particles dynamically
    const particlesContainer = preloader.querySelector(".fqh-particles");
    if (particlesContainer) {
        const starCount = 30; // Jumlah bintang kecil
        for (let i = 0; i < starCount; i++) {
            const star = document.createElement("div");
            star.className = "fqh-star";
            
            // Random positioning & styling variables
            const size = Math.random() * 2.5 + 1; // ukuran 1px s.d 3.5px
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.left = `${Math.random() * 100}%`;
            star.style.top = `${Math.random() * 100}%`;
            
            // Random animation duration & delay (FIXED)
            star.style.setProperty("--duration", `${Math.random() * 2.5 + 1.5}s`);
            star.style.setProperty("--delay", `${Math.random() * 2}s`);
            
            particlesContainer.appendChild(star);
        }
    }
});

// Loading Progress Handler
window.addEventListener("load", () => {
    const progressBar = document.getElementById("fqhProgressBar");
    const progressText = document.getElementById("fqhProgressText");
    
    let currentProgress = 0;
    const interval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 10) + 4;
        if (currentProgress > 100) currentProgress = 100;
        
        if (progressBar) progressBar.style.width = currentProgress + "%";
        if (progressText) progressText.textContent = currentProgress + "%";
        
        if (currentProgress === 100) {
            clearInterval(interval);
            setTimeout(() => {
                document.body.classList.add("fqh-loaded");
            }, 300);
        }
    }, 35);
});