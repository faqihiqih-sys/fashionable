
/* =========================================================
   FQH STUDIO — OCEAN BACKGROUND
   Procedural Jellyfish Animation
   ========================================================= */

(() => {
  'use strict';

  // Ocean berjalan di semua halaman FQH Studio
if (!document.body) return;

if (window.FQHOceanBackground) return;
  if (!document.body) return;

  const Ocean = (() => {
    const host = document.createElement('div');
    host.id = 'fqh-ocean-background';
    host.setAttribute('aria-hidden', 'true');

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');

    host.appendChild(canvas);
    document.body.prepend(host);

    const ctx = canvas.getContext('2d', { alpha: true });

    if (!ctx) {
      host.remove();
      return null;
    }

    const off = document.createElement('canvas');
    const octx = off.getContext('2d', {
      willReadFrequently: true
    });

    if (!octx) {
      host.remove();
      return null;
    }

    const SS = 2;

    const PALETTES = {
      auto: {
        a: [92, 226, 240],
        b: [164, 140, 255],
        tempo: 1,
        size: 1
      },
      fast: {
        a: [98, 240, 192],
        b: [92, 194, 255],
        tempo: 1.55,
        size: .86
      },
      think: {
        a: [168, 132, 255],
        b: [238, 140, 214],
        tempo: .66,
        size: 1.14
      }
    };

    const ACCENTS = [
      'rgba(190,150,220,.28)',
      'rgba(120,205,215,.28)',
      'rgba(160,190,210,.24)',
      'rgba(180,165,235,.28)'
    ];

    const RAMP = [
      ['.', ','],
      ["'", '`'],
      [':', "'"],
      [';', ':'],
      ['o', ';'],
      ['t', 'o'],
      ['%', 't'],
      ['S', '%'],
      ['X', 'S'],
      ['8', 'X'],
      ['@', '8'],
      ['#', '@']
    ];

    const SNOW = ['.', '.', '.', '-', '-', "'", ',', '·'];

    const FONT =
      'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

    let W = 0;
    let H = 0;
    let dpr = 1;

    let cw = 10;
    let ch = 15;
    let cols = 0;
    let rows = 0;
    let ow = 0;
    let oh = 0;
    let fs = 11;

    let jellies = [];
    let snow = [];
    let ripples = [];

    let time = 0;
    let last = 0;
    let acc = 0;
    let raf = 0;

    let playing =
      !window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

    let visible = !document.hidden;

    let gain = 1;
    let typingUntil = 0;
    let boostUntil = 0;
    let flickerUntil = 0;
    let dimUntil = 0;

    let pal = clonePal(PALETTES.auto);
    let palFrom = null;
    let palTo = null;
    let palT = 1;
    let palQ = -1;

    const pointer = {
      x: -1e5,
      y: -1e5
    };

    const target = {
      x: 0,
      y: 0
    };

    const styles = new Map();

    function clonePal(p) {
      return {
        a: p.a.slice(),
        b: p.b.slice(),
        tempo: p.tempo,
        size: p.size
      };
    }

    const lerp = (a, b, t) =>
      a + (b - a) * t;

    const clamp = (v, lo, hi) =>
      v < lo ? lo : v > hi ? hi : v;

    const ease = t =>
      t < .5
        ? 2 * t * t
        : 1 - Math.pow(-2 * t + 2, 2) / 2;

    function hash(x, y, t) {
      let h =
        Math.imul(x, 374761393) ^
        Math.imul(y, 668265263) ^
        Math.imul(t, 1103515245);

      h = Math.imul(h ^ (h >>> 13), 1274126177);
      h ^= h >>> 16;

      return (h >>> 0) / 4294967296;
    }

    function contraction(p) {
      return p < .28
        ? Math.sin(p / .28 * Math.PI / 2)
        : .5 + .5 * Math.cos(
            (p - .28) / .72 * Math.PI
          );
    }

    /* =========================================
       JELLYFISH CREATURES
       ========================================= */

    function baseRadius() {
  return clamp(
    Math.min(W, H * 1.25) * .085,
    46,
    112
  );
}

    function makeJelly(x, y, z) {
      const R0 =
        baseRadius() *
        (.62 + .55 * z) *
        (.88 + Math.random() * .24);

      const j = {
        x,
        y,
        z,
        R0,
        R: R0 * pal.size,
        vx: 0,
        vy: 0,
        theta: (Math.random() - .5) * .6,
        phase: Math.random(),
        c: 0,
        rush: false,
        rate: .86 + Math.random() * .28,
        mix: Math.random(),
        wander: Math.random() * 100,
        tents: []
      };

      const nT = 9;

      for (let i = 0; i < nT; i++) {
        j.tents.push({
          u: -.92 + 1.84 * i / (nT - 1),
          n: 15,
          seg: .25,
          w0: .075,
          w1: .022,
          sw: .6 + Math.random() * .8,
          seed: Math.random() * 6.28,
          arm: false,
          pts: []
        });
      }

      for (const u of [-.3, -.1, .1, .3]) {
        j.tents.push({
          u,
          n: 10,
          seg: .2,
          w0: .17,
          w1: .05,
          sw: 1.1 + Math.random() * .5,
          seed: Math.random() * 6.28,
          arm: true,
          pts: []
        });
      }

      resetTentacles(j);
      return j;
    }

    function resetTentacles(j) {
      const hx = Math.sin(j.theta);
      const hy = -Math.cos(j.theta);

      for (const t of j.tents) {
        const a = anchor(j, t, 0);
        t.pts = [];

        for (let k = 0; k < t.n; k++) {
          const x = a.x - hx * k * t.seg * j.R;
          const y = a.y - hy * k * t.seg * j.R;

          t.pts.push({
            x,
            y,
            px: x,
            py: y
          });
        }
      }
    }

    function anchor(j, t, c) {
      const rx = j.R * (1 - .17 * c);
      const ry = j.R * .8 * (1 + .1 * c);

      const lx = t.u * rx * (t.arm ? 1 : .95);
      const ly = t.arm
        ? ry * .05
        : -ry * .03 * (1 - Math.abs(t.u));

      const cs = Math.cos(j.theta);
      const sn = Math.sin(j.theta);

      return {
        x: j.x + lx * cs - ly * sn,
        y: j.y + lx * sn + ly * cs
      };
    }

    const SLOTS = [
    [.20, .40, .82],
    [.80, .30, 1.00],
    [.40, .90, .92],
    [.66, .72, .58],
    [.07, .97, .62],
    [.92, .90, .50],

    // Dua jellyfish tambahan
    [.28, .22, .74],
    [.73, .52, .68]
];

const HUES = [
    .12, .90, .30, .78,
    .55, .04, .66, .42
];

function desiredCount() {
    return W < 600 ? 5 : W < 1100 ? 7 : 8;
}

    function seedJellies() {
      jellies = [];

      const n = desiredCount();

      for (let i = 0; i < n; i++) {
        const s = SLOTS[i];

        const j = makeJelly(
          s[0] * W,
          s[1] * H,
          s[2]
        );

        j.mix = HUES[i];
        jellies.push(j);
      }

      jellies.sort((a, b) => a.z - b.z);
    }

    function respawn(j) {
      j.y = H + j.R * (1.2 + Math.random());
      j.x = W * (.08 + Math.random() * .84);

      j.vx = 0;
      j.vy = 0;
      j.theta = (Math.random() - .5) * .5;

      j.mix = Math.random() < .5
        ? Math.random() * .35
        : .65 + Math.random() * .35;

      resetTentacles(j);
    }

    function seedSnow() {
      snow = [];

      const n = Math.round(cols * rows / 80);

      for (let i = 0; i < n; i++) {
        const a = .035 + Math.random() * .075;

        snow.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vy: 3 + Math.random() * 8,
          vx: (Math.random() - .5) * 3,
          seed: Math.random() * 6.28,
          g: SNOW[
            (Math.random() * SNOW.length) | 0
          ],
          run: Math.random() < .16
            ? 2 + ((Math.random() * 3) | 0)
            : 1,
          style: `rgba(150,172,205,${a.toFixed(3)})`
        });
      }
    }

    /* =========================================
       ANIMATION SIMULATION
       ========================================= */

    function step(dt) {
      time += dt;

      if (palT < 1) {
        palT = Math.min(1, palT + dt / .9);

        const q = Math.round(palT * 18);

        if (q !== palQ) {
          palQ = q;

          const t = ease(q / 18);

          pal = {
            a: palFrom.a.map(
              (v, i) => lerp(v, palTo.a[i], t)
            ),
            b: palFrom.b.map(
              (v, i) => lerp(v, palTo.b[i], t)
            ),
            tempo: lerp(
              palFrom.tempo,
              palTo.tempo,
              t
            ),
            size: lerp(
              palFrom.size,
              palTo.size,
              t
            )
          };

          styles.clear();
        }
      }

      const typing = time < typingUntil;
      const boosting = time < boostUntil;

      const gTarget = time < dimUntil
        ? .3
        : (typing ? 1.1 : 1) *
          (boosting ? 1.25 : 1);

      gain +=
        (gTarget - gain) *
        Math.min(
          1,
          dt * (gTarget < gain ? 9 : 2.4)
        );

      const tempo = pal.tempo * (typing ? 1.28 : 1);

      for (const j of jellies) {
        j.R +=
          (j.R0 * pal.size - j.R) *
          Math.min(1, dt * 1.4);

        j.phase +=
          dt * (1 / 2.6) * j.rate * tempo +
          (j.rush ? dt * 2.2 : 0);

        if (j.phase >= 1) {
          j.phase -= 1;
          j.rush = false;
        }

        const c = contraction(j.phase);
        const dc = c - j.c;

        j.c = c;

        const hx = Math.sin(j.theta);
        const hy = -Math.cos(j.theta);

        if (dc > 0) {
          const thrust =
            62 * (.5 + .5 * j.z) * Math.sqrt(tempo);

          j.vx += hx * dc * thrust;
          j.vy += hy * dc * thrust;
        }

        const drag = Math.exp(-dt * 1.15);

        j.vx *= drag;
        j.vy *= drag;

        j.vx +=
          Math.sin(time * .07 + j.wander) * 1.6 * dt;

        j.x += j.vx * dt;
        j.y += j.vy * dt;

        let want = Math.sin(time * .11 + j.wander) * .5;

        if (typing) {
          want = clamp(
            Math.atan2(
              target.x - j.x,
              -(target.y - j.y)
            ),
            -1.15,
            1.15
          );
        }

        const pdx = j.x - pointer.x;
        const pdy = j.y - pointer.y;
        const pd = Math.hypot(pdx, pdy) || 1;

        if (pd < j.R * 2.4) {
          const push =
            (1 - pd / (j.R * 2.4)) * 42 * dt;

          j.vx += pdx / pd * push;
          j.vy += pdy / pd * push;
        }

        j.theta +=
          (want - j.theta) *
          Math.min(1, dt * (typing ? .9 : .32));

        if (j.y < -j.R * 4.4) {
          respawn(j);
        } else if (j.x < -j.R * 3.2) {
          shiftJelly(j, W + j.R * 3, 0);
        } else if (j.x > W + j.R * 3.2) {
          shiftJelly(j, -W - j.R * 3, 0);
        } else if (j.y > H + j.R * 6) {
          shiftJelly(j, 0, -(H + j.R * 9));
        }

        const cs = Math.cos(j.theta);
        const sn = Math.sin(j.theta);
        const trail = .42 + .25 * (1 - c);
        const sway = time * 1.5 * pal.tempo;

        for (const t of j.tents) {
          const p = t.pts;
          const a = anchor(j, t, c);
          const seg = t.seg * j.R;

          p[0].x = a.x;
          p[0].y = a.y;
          p[0].px = a.x;
          p[0].py = a.y;

          const flare = t.arm ? 0 : t.u * c * .7;

          for (let k = 1; k < p.length; k++) {
            const q = p[k];
            const pr = p[k - 1];
            const f = k / p.length;

            const vx = (q.x - q.px) * .88;
            const vy = (q.y - q.py) * .88;

            q.px = q.x;
            q.py = q.y;

            const s =
              Math.sin(
                sway - k * .42 + t.seed
              ) *
              t.sw *
              (.25 + f) *
              .55 +
              flare * (1 - f);

            q.x += vx - hx * trail + cs * s;
            q.y += vy - hy * trail + sn * s;

            const ex = q.x - pointer.x;
            const ey = q.y - pointer.y;
            const ed = ex * ex + ey * ey;

            if (ed < 12100) {
              const d = Math.sqrt(ed) || 1;
              const push = (1 - d / 110) * 2.6;

              q.x += ex / d * push;
              q.y += ey / d * push;
            }

            const dx = q.x - pr.x;
            const dy = q.y - pr.y;
            const d = Math.hypot(dx, dy) || 1;

            q.x = pr.x + dx / d * seg;
            q.y = pr.y + dy / d * seg;
          }
        }
      }

      for (const s of snow) {
        s.y += s.vy * dt;

        s.x +=
          (s.vx + Math.sin(time * .3 + s.seed) * 2) *
          dt;

        if (s.y > H + ch) {
          s.y = -ch;
          s.x = Math.random() * W;
        }

        if (s.x < -cw * 8) {
          s.x += W + cw * 8;
        } else if (s.x > W + cw) {
          s.x -= W + cw * 8;
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (time - ripples[i].t0 > ripples[i].dur) {
          ripples.splice(i, 1);
        }
      }
    }

    function shiftJelly(j, dx, dy) {
      j.x += dx;
      j.y += dy;

      for (const t of j.tents) {
        for (const q of t.pts) {
          q.x += dx;
          q.px += dx;
          q.y += dy;
          q.py += dy;
        }
      }
    }

    /* =========================================
       DRAWING
       ========================================= */

    function col(m, k, w) {
      return `rgb(
        ${Math.min(255, (1 - m) * k * 255) | 0},
        ${Math.min(255, w * 255) | 0},
        ${Math.min(255, m * k * 255) | 0}
      )`;
    }

    function drawField() {
      octx.setTransform(1, 0, 0, 1, 0, 0);
      octx.globalCompositeOperation = 'source-over';
      octx.fillStyle = '#000';
      octx.fillRect(0, 0, ow, oh);

      octx.setTransform(
        SS / cw,
        0,
        0,
        SS / ch,
        0,
        0
      );

      octx.globalCompositeOperation = 'lighter';
      octx.lineCap = 'round';
      octx.lineJoin = 'round';

      for (const r of ripples) {
        const t = (time - r.t0) / r.dur;
        if (t < 0) continue;

        const rad =
          (1 - Math.pow(1 - t, 3)) * r.max;

        const fade = 1 - t;

        octx.lineWidth = 6 + 12 * fade;
        octx.strokeStyle =
          col(.5, .5 * fade, .55 * fade);

        octx.beginPath();
        octx.ellipse(
          r.x,
          r.y,
          rad,
          rad * .56,
          0,
          0,
          Math.PI * 2
        );
        octx.stroke();
      }

      const boostT = time < boostUntil
        ? (boostUntil - time) / 1.8
        : 0;

      for (const j of jellies) {
        const k =
          gain *
          (.54 + .56 * j.z) *
          (1 + boostT * .9 * j.c);

        const m = j.mix;

        for (const t of j.tents) {
          const p = t.pts;
          const n = p.length;

          for (let s = 0; s < n - 1; s += 3) {
            const f = s / (n - 1);

            octx.lineWidth =
              lerp(t.w0, t.w1, f) * j.R;

            octx.strokeStyle = col(
              m,
              k * (t.arm ? .5 : .46) *
                (1 - f * .82),
              t.arm ? .1 * k : 0
            );

            octx.beginPath();
            octx.moveTo(p[s].x, p[s].y);

            for (
              let q = s + 1;
              q <= Math.min(n - 1, s + 3);
              q++
            ) {
              octx.lineTo(p[q].x, p[q].y);
            }

            octx.stroke();
          }
        }

        const c = j.c;
        const rx = j.R * (1 - .17 * c);
        const ry = j.R * .8 * (1 + .1 * c);

        octx.save();
        octx.translate(j.x, j.y);
        octx.rotate(j.theta);

        octx.beginPath();
        octx.moveTo(-rx, 0);

        octx.bezierCurveTo(
          -rx,
          -ry * .58,
          -rx * .56,
          -ry,
          0,
          -ry
        );

        octx.bezierCurveTo(
          rx * .56,
          -ry,
          rx,
          -ry * .58,
          rx,
          0
        );

        octx.quadraticCurveTo(
          0,
          -ry * .2,
          -rx,
          0
        );

        octx.closePath();

        const g = octx.createRadialGradient(
          0,
          -ry * .38,
          rx * .1,
          0,
          -ry * .3,
          rx * 1.05
        );

        g.addColorStop(0, col(m, k * .34, .1 * k));
        g.addColorStop(.7, col(m, k * .42, .03 * k));
        g.addColorStop(1, col(m, k * .66, .08 * k));

        octx.fillStyle = g;
        octx.fill();

        octx.lineWidth = Math.max(5, j.R * .085);
        octx.strokeStyle = col(m, k * .55, .2 * k);
        octx.stroke();

        // Four internal details
        octx.lineWidth = Math.max(3, j.R * .05);
        octx.strokeStyle = col(m, k * .14, .52 * k);

        for (let i = 0; i < 4; i++) {
          const ang = Math.PI / 4 + i * Math.PI / 2;

          octx.beginPath();
          octx.ellipse(
            Math.cos(ang) * rx * .26,
            -ry * .44 + Math.sin(ang) * ry * .2,
            rx * .14,
            ry * .12,
            ang,
            0,
            Math.PI * 2
          );
          octx.stroke();
        }

        // Small glowing bulbs
        octx.fillStyle = col(m, k * .4, .36 * k);

        for (let i = 0; i <= 8; i++) {
          const u = -.95 + 1.9 * i / 8;

          octx.beginPath();
          octx.arc(
            u * rx,
            -ry * .03 * (1 - Math.abs(u)),
            Math.max(2.5, j.R * .034),
            0,
            Math.PI * 2
          );
          octx.fill();
        }

        octx.restore();
      }
    }

    /* =========================================
       WHITE THEME GLYPH STYLE
       ========================================= */

    function style(tb, lv, wb) {
      const key = (tb * 12 + lv) * 3 + wb;

      let s = styles.get(key);
      if (s) return s;

      const t = tb / 5;
      const L = (lv + .5) / 12;

      const base = [0, 1, 2].map(
        i => lerp(pal.a[i], pal.b[i], t)
      );

      const hot = lv >= 10 && wb > 0;

      const tile = base.map(
  v => Math.round(lerp(v, 255, .86))
);

const glyph = base.map(
  v => Math.round(lerp(v, 35, .38))
);

const tileAlpha = hot
  ? .20
  : .05 + L * .09;

const glyphAlpha = hot
  ? .68
  : .36 + L * .34;

      s = {
        tile: `rgba(
          ${tile[0]},
          ${tile[1]},
          ${tile[2]},
          ${tileAlpha.toFixed(3)}
        )`,

        glyph: `rgba(
          ${glyph[0]},
          ${glyph[1]},
          ${glyph[2]},
          ${glyphAlpha.toFixed(3)}
        )`
      };

      styles.set(key, s);
      return s;
    }

    function render() {
      if (!W) return;

      drawField();

      const d = octx.getImageData(
        0,
        0,
        ow,
        oh
      ).data;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      ctx.font = `500 ${fs}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const ty = ch / 2 + .5;
      const tx = cw / 2;

      for (const s of snow) {
        const cx = Math.floor(s.x / cw);
        const cy = Math.floor(s.y / ch);

        ctx.fillStyle = s.style;

        for (let r = 0; r < s.run; r++) {
          ctx.fillText(
            s.run > 1 ? '-' : s.g,
            (cx + r * 2) * cw + tx,
            cy * ch + ty
          );
        }
      }

      const tickRate =
        time < flickerUntil ? 10 : 1.4;

      const row = ow * 4;

      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const i =
            (cy * SS * ow + cx * SS) * 4;

          const a =
            (d[i] + d[i + 4] +
             d[i + row] + d[i + row + 4]) / 1020;

          const w =
            (d[i + 1] + d[i + 5] +
             d[i + row + 1] + d[i + row + 5]) / 1020;

          const b =
            (d[i + 2] + d[i + 6] +
             d[i + row + 2] + d[i + row + 6]) / 1020;

          const L = Math.min(1, a + b + w * .55);

          if (L < .055) continue;

          const tb = Math.round(
            b / (a + b + 1e-4) * 5
          );

          const lv = Math.min(11, (L * 12) | 0);
          const wb = w < .12 ? 0 : w < .32 ? 1 : 2;

          const st = style(tb, lv, wb);

          const x = cx * cw;
          const y = cy * ch;

          if (lv >= 1) {
            ctx.fillStyle = st.tile;
            ctx.fillRect(
              x + 1,
              y + 1,
              cw - 2,
              ch - 2
            );
          }

          const tick = Math.floor(
            time * tickRate +
            ((cx * 7 + cy * 13) & 15) / 16
          );

          const h = hash(cx, cy, tick);

          ctx.fillStyle =
            lv >= 4 && lv < 10 && h > .986
              ? ACCENTS[(h * 1e4 | 0) & 3]
              : st.glyph;

          ctx.fillText(
            RAMP[lv][h < .55 ? 0 : 1],
            x + tx,
            y + ty
          );
        }
      }
    }

    /* =========================================
       ANIMATION LOOP
       ========================================= */

    function loop(now) {
      raf = requestAnimationFrame(loop);

      if (!last) {
        last = now;
        return;
      }

      let dt = (now - last) / 1000;
      last = now;

      acc += Math.min(dt, .1);

      if (acc < 1 / 30) return;

      const n = Math.max(
        1,
        Math.min(6, Math.round(acc * 60))
      );

      const h = acc / n;

      for (let i = 0; i < n; i++) {
        step(h);
      }

      acc = 0;
      render();
    }

    function sync() {
      const should =
        playing &&
        visible &&
        W > 0;

      if (should && !raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      } else if (!should && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    /* =========================================
       RESPONSIVE CANVAS
       ========================================= */

    function resize() {
      const r = host.getBoundingClientRect();

      const nW = Math.max(1, Math.round(r.width));
      const nH = Math.max(1, Math.round(r.height));

      if (nW === W && nH === H) return;

      const sx = W ? nW / W : 1;
      const sy = H ? nH / H : 1;
      const first = !W;

      W = nW;
      H = nH;

      dpr = Math.min(
        2,
        window.devicePixelRatio || 1
      );

      cw = W < 600 ? 8 : W < 1100 ? 9 : 10;
      ch = Math.round(cw * 1.5);
      fs = Math.round(ch * .74);

      cols = Math.ceil(W / cw);
      rows = Math.ceil(H / ch);

      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      ow = cols * SS;
      oh = rows * SS;

      off.width = ow;
      off.height = oh;

      host.style.setProperty('--cw', cw + 'px');
      host.style.setProperty('--ch', ch + 'px');

      if (first) {
        seedJellies();

        for (let i = 0; i < 200; i++) {
          step(1 / 60);
        }
      } else {
        for (const j of jellies) {
          shiftJelly(
            j,
            j.x * (sx - 1),
            j.y * (sy - 1)
          );
        }

        const n = desiredCount();

        while (jellies.length > n) {
          jellies.pop();
        }

        while (jellies.length < n) {
          const j = makeJelly(
            W * Math.random(),
            H + 80,
            .5 + Math.random() * .4
          );

          respawn(j);
          jellies.unshift(j);
        }
      }

      seedSnow();
      render();
      sync();
    }

    document.addEventListener(
      'visibilitychange',
      () => {
        visible = !document.hidden;
        sync();
      }
    );

    return {
      resize,

      redraw() {
        styles.clear();
        render();
      },

      setTarget(x, y) {
        target.x = x;
        target.y = y;
      },

      setPointer(x, y) {
        pointer.x = x;
        pointer.y = y;
      },

      setPlaying(v) {
        playing = v;
        sync();

        if (!v) render();
      },

      isPlaying: () => playing,

      setMode(m) {
        const p = PALETTES[m] || PALETTES.auto;

        if (!playing || !W) {
          pal = clonePal(p);
          palT = 1;
          styles.clear();
          render();
          return;
        }

        palFrom = clonePal(pal);
        palTo = p;
        palT = 0;
        palQ = -1;
      },

      typing() {
        typingUntil = time + 1.8;
      },

      pulse() {
        if (!playing) return;

        boostUntil = time + 1.8;
        flickerUntil = time + 1.2;

        for (const j of jellies) {
          j.rush = true;
        }

        ripples.push({
          x: target.x,
          y: target.y,
          t0: time,
          dur: 1.7,
          max: Math.max(W, H) * .62
        });

        ripples.push({
          x: target.x,
          y: target.y,
          t0: time + .26,
          dur: 1.7,
          max: Math.max(W, H) * .5
        });
      },

      dim() {
        if (playing) {
          dimUntil = time + .5;
        }
      },

      hostRect: () => host.getBoundingClientRect()
    };
  })();

  if (!Ocean) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  const host = document.getElementById(
    'fqh-ocean-background'
  );

  if (!host) return;

  const resizeObserver = new ResizeObserver(
    () => Ocean.resize()
  );

  resizeObserver.observe(host);

  window.addEventListener(
    'resize',
    Ocean.resize,
    { passive: true }
  );

  const onPointerMove = (event) => {
    if (event.pointerType === 'touch') return;

    const rect = host.getBoundingClientRect();

    Ocean.setPointer(
      event.clientX - rect.left,
      event.clientY - rect.top
    );

    Ocean.setTarget(
      event.clientX - rect.left,
      event.clientY - rect.top
    );
  };

  const onPointerLeave = () => {
    Ocean.setPointer(-1e5, -1e5);
  };

  window.addEventListener(
    'pointermove',
    onPointerMove,
    { passive: true }
  );

  document.documentElement.addEventListener(
    'pointerleave',
    onPointerLeave
  );

  const onMotionChange = () => {
    Ocean.setPlaying(!reducedMotion.matches);
  };

  reducedMotion.addEventListener?.(
    'change',
    onMotionChange
  );

  Ocean.resize();
  Ocean.setPlaying(!reducedMotion.matches);

  window.FQHOceanBackground = {
    pause() {
      Ocean.setPlaying(false);
    },

    play() {
      if (!reducedMotion.matches) {
        Ocean.setPlaying(true);
      }
    },

    setMode(mode) {
      Ocean.setMode(mode);
    },

    destroy() {
      resizeObserver.disconnect();

      window.removeEventListener(
        'resize',
        Ocean.resize
      );

      window.removeEventListener(
        'pointermove',
        onPointerMove
      );

      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave
      );

      reducedMotion.removeEventListener?.(
        'change',
        onMotionChange
      );

      Ocean.setPlaying(false);
      host.remove();

      delete window.FQHOceanBackground;
    }
  };

})();


