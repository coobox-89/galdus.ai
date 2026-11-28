// Galdus.ai
// Copyright (C) 2026 Mario Cubello
// Author: Mario Cubello
// SPDX-License-Identifier: AGPL-3.0-only

import React, { useEffect, useMemo, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
// Imported so Vite fingerprints the file names: a new artwork is never served from an old cache.
import plate1000 from './assets/hero/plate-1000.webp';
import plate1672 from './assets/hero/plate-1672.webp';
import plate2508 from './assets/hero/plate-2508.webp';
import armMask from './assets/hero/arm-mask.png';

// Full-bleed scene reconstructed from the approved mockup (UI removed), with motion layers
// aligned to the photo in percentages so they stay on the arm at every screen size.

const W = 1672, H = 941;
// Mesh nodes on the digital arm, in % of the arm box: bright mesh joints well inside arm-mask.png (detected on the 2508 px artwork).
const NODES = [[33.74, 68.65], [27.14, 22.45], [25.67, 65.68], [32.76, 22.92], [24.45, 20.43], [23.84, 55.82], [28.61, 62.95], [24.21, 72.57], [54.65, 81.71], [29.1, 9.14], [21.64, 23.04], [37.04, 20.9], [31.42, 18.29], [41.2, 23.52], [57.58, 84.32], [23.72, 16.15], [17.36, 65.56], [43.4, 82.9], [51.34, 87.29], [42.91, 78.98], [39.24, 75.06], [44.25, 87.77], [21.52, 28.62], [28.0, 16.98], [23.11, 25.3], [25.06, 29.45], [28.12, 69.0], [21.03, 18.41], [17.36, 30.17], [27.14, 60.33], [15.4, 62.83], [18.95, 60.93], [34.35, 63.3], [14.43, 59.38], [40.95, 81.59], [35.45, 40.62], [27.87, 34.92], [14.18, 67.1], [20.17, 76.96], [55.38, 77.91], [48.53, 79.57], [17.85, 54.51], [14.3, 56.77], [26.04, 79.69], [39.85, 84.44], [16.14, 19.36], [37.9, 72.68], [54.77, 85.39], [13.69, 15.44], [17.48, 26.6], [31.42, 38.36], [39.24, 40.38], [31.3, 71.38], [46.58, 83.14], [60.15, 86.34], [31.3, 64.01], [35.94, 74.94], [51.22, 89.9], [28.0, 38.24], [22.0, 40.38], [35.33, 70.78], [30.93, 76.84], [20.9, 33.49], [35.94, 59.5], [17.11, 72.68], [24.21, 37.89], [19.19, 44.42], [51.96, 80.05], [65.4, 88.95], [8.92, 37.77]];

function seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function Snow({ reduce }) {
  const ref = useRef(null);
  useEffect(() => {
    if (reduce) return undefined;
    const c = ref.current, ctx = c.getContext('2d');
    let raf;
    const flakes = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 2.3, s: .15 + Math.random() * .75, d: Math.random() * 6 }));
    const resize = () => { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; };
    resize(); window.addEventListener('resize', resize);
    const tick = t => {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const f of flakes) {
        f.y += f.s * .0015; f.x += Math.sin(t / 1700 + f.d) * .00045;
        if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
        ctx.globalAlpha = .2 + f.r / 6; ctx.fillStyle = '#F8FAFC';
        ctx.beginPath(); ctx.arc(f.x * c.width, f.y * c.height, f.r * devicePixelRatio, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [reduce]);
  return <canvas ref={ref} className="hero-snow" aria-hidden="true" />;
}

export function Backdrop() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 45, damping: 18 }), sy = useSpring(my, { stiffness: 45, damping: 18 });
  const plate = { x: useTransform(sx, v => v * -18), y: useTransform(sy, v => v * -10) };
  const fog = { x: useTransform(sx, v => v * 40), y: useTransform(sy, v => v * 12) };
  useEffect(() => {
    if (reduce) return undefined;
    const on = e => { mx.set(e.clientX / window.innerWidth - .5); my.set(e.clientY / window.innerHeight - .5); };
    window.addEventListener('pointermove', on);
    return () => window.removeEventListener('pointermove', on);
  }, [mx, my, reduce]);

  // Nodes of the mesh light up in place; a few motes drift a little, always inside the arm mask.
  const sparks = useMemo(() => {
    const r = seeded(7);
    return NODES.map(([x, y], k) => ({ x, y, k, s: 3 + Math.floor(r() * 3), d: r() * 6, t: 1.6 + r() * 2.2, dx: (r() - .5) * 14, dy: -4 - r() * 14 }));
  }, []);
  const src = n => ({ 1000: plate1000, 1672: plate1672, 2508: plate2508 })[n];

  return (
    <div className="hero-bg" aria-hidden="true">
      <img className="plate-fill" src={src(1000)} alt="" draggable="false" />
      <motion.div className="plate" style={plate}
        initial={reduce ? false : { opacity: 0, scale: 1.12, filter: 'blur(14px) brightness(.6)' }}
        animate={{ opacity: 1, scale: 1.04, filter: 'blur(0px) brightness(1)' }} transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}>
        <motion.div className="plate-inner" animate={reduce ? undefined : { scale: [1, 1.025, 1] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}>
          <img src={src(1672)} srcSet={`${src(1000)} 1000w, ${src(1672)} 1672w, ${src(2508)} 2508w`} sizes="(max-width: 900px) 200vw, 110vw"
            alt="" fetchPriority="high" draggable="false" />
          {!reduce && (
            <div className="arm-fx" style={{ '--am': `url(${armMask})`, '--plate': `url(${src(2508)})` }}>
              <i className="arm-glow" /><i className="arm-sweep" /><i className="arm-pulse" />
              {sparks.map(p => (
                <motion.i key={p.k} className="spark" style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s }}
                  initial={{ opacity: 0 }} animate={{ opacity: [0, 1, .85, 0], x: [0, 0, p.dx * .5, p.dx], y: [0, 0, p.dy * .5, p.dy], scale: [.5, 1.3, 1, .6] }}
                  transition={{ duration: p.t, delay: 1.8 + p.d, repeat: Infinity, repeatDelay: p.d * .5, ease: 'easeOut' }} />))}
            </div>
          )}
        </motion.div>
      </motion.div>
      <motion.div className="hero-fog" style={fog} />
      <Snow reduce={reduce} />
      <div className="hero-shade" />
    </div>
  );
}
