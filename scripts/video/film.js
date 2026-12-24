/**
 * Draws both videos as pure functions of time, so every frame is exact and repeatable.
 *   cut=film      the 45 s website film, cut to the music (120 BPM: one bar = 2 s, drop at 16 s)
 *   cut=intro-en  the home page intro with English voice-over
 *   cut=intro-ur  the same intro with Urdu voice-over
 */
const timeline = await (await fetch('timeline.json')).json();
const query = new URLSearchParams(location.search);
const cut = query.get('cut') || 'film';
const stage = document.getElementById('stage');
stage.style.transform = `scale(${innerWidth / 1920})`;

/* ---------- helpers ---------- */
const clamp = (x) => Math.min(1, Math.max(0, x));
const out = (x) => 1 - (1 - x) ** 4;
const inOut = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);
/** Progress 0..1 of a move that starts at `a` and lasts `d` seconds. */
const at = (t, a, d, ease = out) => ease(clamp((t - a) / d));
const mix = (a, b, p) => a + (b - a) * p;
const W = 1920;
const H = 1080;

const el = (parent, html, style = {}) => {
  const box = document.createElement('div');
  box.innerHTML = html;
  const node = box.firstElementChild;
  Object.assign(node.style, style);
  parent.append(node);
  return node;
};
const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' && !['opacity', 'zIndex', 'fontWeight'].includes(k) ? `${v}px` : v]));

/** Wide heading whose text rises out of its baseline while the letters open up. */
function line(scene, text, style, a, d = 1.1) {
  const node = el(scene, `<div class="wide mask"><span>${text}</span></div>`, px(style));
  const span = node.firstElementChild;
  return (t) => {
    const p = at(t, a, d);
    span.style.transform = `translateY(${mix(118, 0, at(t, a, d * 0.7))}%)`;
    span.style.fontStretch = `${mix(62, 116, p)}%`;
  };
}
function note(scene, text, style, a) {
  const node = el(scene, `<div class="note">${text}</div>`, px(style));
  return (t) => {
    const p = at(t, a, 0.8);
    node.style.opacity = p;
    node.style.transform = `translateY(${mix(26, 0, p)}px)`;
  };
}
/** Browser window showing a tall page capture; `scroll` maps time to a 0..1 scroll position. */
function browser(scene, src, { x, y, w, h, dark = false, a = 0, scroll = () => 0, from = 420 }) {
  const node = el(scene, `<div class="frame ${dark ? 'dark' : ''}"><div class="bar">hassanadvani-portfolio.vercel.app</div><div class="view"><img src="${src}"></div></div>`, px({ left: x, top: y, width: w }));
  node.lastElementChild.style.height = `${h - 46}px`;
  const img = node.querySelector('img');
  return (t) => {
    const p = at(t, a, 1.3);
    node.style.transform = `translateY(${mix(from, 0, p)}px) scale(${mix(0.94, 1, p)})`;
    node.style.opacity = clamp((t - a) / 0.25);
    const room = Math.max(0, img.offsetHeight - (h - 46));
    img.style.transform = `translateY(${-Math.min(room, scroll(t))}px)`;
  };
}
/** The diamond weave from the site's hero. */
function weave(scene, strength = 1) {
  const c = el(scene, `<canvas width="${W}" height="${H}"></canvas>`);
  const g = c.getContext('2d');
  const gap = 62;
  return (t) => {
    g.clearRect(0, 0, W, H);
    const show = at(t, 0, 2.2, (x) => x);
    const pt = (col, r) => {
      const x = col * gap + (r % 2 ? gap / 2 : 0);
      const y = (r * gap) / 2;
      const wave = Math.sin(x * 0.0045 + y * 0.0068 - t * 1.1);
      return { x: x + wave * 7, y: y + Math.cos(x * 0.0052 - t * 0.8) * 8, glow: Math.max(0, wave) ** 3 };
    };
    g.strokeStyle = `rgba(255,255,255,${0.08 * strength * show})`;
    g.lineWidth = 1.4;
    g.beginPath();
    for (let r = -2; r < (H * 2) / gap + 2; r += 1) {
      const shift = r % 2 ? 0 : -1;
      for (let i = -1; i < W / gap + 2; i += 1) {
        const p = pt(i, r);
        for (const q of [pt(i + shift, r + 1), pt(i + shift + 1, r + 1)]) {
          g.moveTo(p.x, p.y);
          g.lineTo(q.x, q.y);
        }
      }
    }
    g.stroke();
    for (let r = -2; r < (H * 2) / gap + 2; r += 1)
      for (let i = -1; i < W / gap + 2; i += 1) {
        const p = pt(i, r);
        const s = 2 + p.glow * 2.6;
        g.fillStyle = `rgba(247,196,206,${(0.12 + p.glow * 0.45) * strength * show})`;
        g.beginPath();
        g.moveTo(p.x, p.y - s);
        g.lineTo(p.x + s, p.y);
        g.lineTo(p.x, p.y + s);
        g.lineTo(p.x - s, p.y);
        g.fill();
      }
  };
}
function portrait(scene, { x, y, w, h }, a) {
  const node = el(scene, `<div class="shot"><img src="/cap/portrait.jpg"></div>`, px({ left: x, top: y, width: w, height: h }));
  const img = node.firstElementChild;
  return (t) => {
    node.style.clipPath = `inset(${mix(100, 0, at(t, a, 1.1))}% 0 0 0 round 12px)`;
    img.style.transform = `scale(${mix(1.25, 1.02, at(t, a, 3.4))})`;
  };
}
const COVERS = ['/covers/souqly.jpg', '/covers/hamjamaat.jpg', '/cap/ah-clothing-hub.jpg', '/covers/gu-tech-lms-portal.jpg', '/covers/portfolio-website.jpg', '/covers/budgetwise.jpg', '/covers/coursepilot.jpg', '/covers/student-task-tracker.jpg', '/covers/focusflow.jpg', '/cap/periodic-table.jpg', '/cap/simple-calculator.jpg'];
/** Three columns of project screenshots drifting past each other. */
function wall(scene, { x, w, a = 0, speed = 60 }) {
  const gap = 28;
  const cw = (w - gap * 2) / 3;
  const ch = cw * 0.625;
  const n = 6;
  const cards = [];
  for (let c = 0; c < 3; c += 1)
    for (let r = 0; r < n; r += 1) cards.push({ c, r, node: el(scene, `<div class="shot"><img src="${COVERS[(c * 4 + r) % COVERS.length]}"></div>`, px({ left: x + c * (cw + gap), top: 0, width: cw, height: ch })) });
  return (t) => {
    const total = n * (ch + gap);
    cards.forEach(({ c, r, node }) => {
      const drift = (t - a) * speed * (c === 1 ? 1 : -1);
      const y = ((((r * (ch + gap) + drift + c * 90) % total) + total) % total) - ch - gap;
      const p = at(t, a + c * 0.12, 1.2);
      node.style.transform = `translateY(${y + mix(700, 0, p)}px)`;
    });
  };
}
/** Rows of technology names sliding in opposite directions. */
function bands(scene, rows, { y, size, colors, a = 0, speed = 150 }) {
  const nodes = rows.map((r, i) => el(scene, `<div class="wide">${[...r, ...r, ...r].map((n) => `<span style="margin-right:.5em">${n}</span>`).join('')}</div>`, px({ left: 0, top: y + i * size * 1.2, fontSize: size, color: colors[i % colors.length] })));
  return (t) => nodes.forEach((node, i) => {
    const p = at(t, a + i * 0.1, 1);
    const move = i % 2 ? -1500 + (t - a) * speed : -200 - (t - a) * speed;
    node.style.transform = `translateX(${move + mix(i % 2 ? -900 : 900, 0, p)}px)`;
    node.style.opacity = p;
  });
}
function certificates(scene, a, { x, y, w }) {
  const nodes = [9, 8, 6, 4, 2, 1].map((n) => el(scene, `<div class="shot" style="background:#fff;box-shadow:0 30px 60px -30px rgba(10,16,34,.5)"><img src="/certs/certificate-${n}.webp"></div>`, px({ left: x, top: y, width: w, height: w * 0.76 })));
  return (t) => nodes.forEach((node, i) => {
    const p = at(t, a + i * 0.13, 0.9);
    const k = i - (nodes.length - 1) / 2;
    node.style.transform = `translate(${mix(900, k * 62, p)}px, ${mix(240, k * 34, p)}px) rotate(${mix(14, k * 2.2, p)}deg)`;
    node.style.opacity = clamp((t - a - i * 0.13) / 0.2);
  });
}
function phone(scene, src, { x, y, w, h, a, pan }) {
  const node = el(scene, `<div class="phone"><img src="${src}"></div>`, px({ left: x, top: y, width: w, height: h }));
  const img = node.firstElementChild;
  return (t) => {
    node.style.transform = `translateY(${mix(1100, 0, at(t, a, 1.1))}px)`;
    img.style.transform = `translateY(${-Math.max(0, t - a - 0.5) * pan}px)`;
  };
}
const brand = (scene, style, color) => el(scene, `<div class="wide" style="font-stretch:100%"><span style="color:${color}">&lt;</span>MHA<span style="color:${color}">.</span>dev<span style="color:${color}">/&gt;</span></div>`, px(style));

/** The website address, typed out. */
function address(scene, style, a) {
  const text = 'hassanadvani-portfolio.vercel.app';
  const node = el(scene, '<div class="note"></div>', px(style));
  return (t) => {
    const n = Math.round(clamp((t - a) / 1.1) * text.length);
    node.innerHTML = `${text.slice(0, n)}<span style="opacity:${t > a && Math.floor(t * 2.5) % 2 === 0 ? 1 : 0};font-weight:300">|</span>`;
    node.style.opacity = t >= a ? 1 : 0;
  };
}

/* ---------- scenes: each returns the functions to run every frame ---------- */
const SCENES = {
  name: (s) => [weave(s), line(s, 'Hassan Advani', { left: 110, top: 390, fontSize: 204 }, 0.25, 2.2), note(s, 'Building useful things for the web.', { left: 122, top: 660, fontSize: 52, fontWeight: 600 }, 1.5)],
  statement: (s) => [line(s, 'Web apps', { left: 150, top: 250, fontSize: 190 }, 0.1), line(s, 'people can', { left: 150, top: 450, fontSize: 190 }, 0.6), line(s, 'open and use.', { left: 150, top: 650, fontSize: 190, color: '#7a1f35' }, 1.1)],
  person: (s) => [line(s, 'Computer', { left: 130, top: 230, fontSize: 138 }, 0.2), line(s, 'science', { left: 130, top: 376, fontSize: 138 }, 0.32), line(s, 'student', { left: 130, top: 522, fontSize: 138 }, 0.44), note(s, 'GU Tech, Karachi', { left: 138, top: 710, fontSize: 48, fontWeight: 600, color: '#f7c4ce' }, 0.9), portrait(s, { x: 1140, y: 90, w: 660, h: 800 }, 0.15)],
  fresh: (s, d) => {
    const word = el(s, '<div class="wide" style="transform-origin:50% 50%;left:0;right:0;text-align:center">My new website</div>', px({ top: 440, fontSize: 168 }));
    return [(t) => {
      const p = clamp(t / d);
      word.style.fontStretch = `${mix(62, 122, inOut(clamp(t / (d - 0.4))))}%`;
      word.style.opacity = clamp(t / 0.3);
      word.style.transform = `scale(${1 + p * 0.08 + at(t, d - 0.5, 0.7, (x) => x ** 3) * 0.7})`;
    }];
  },
  home: (s, d) => [browser(s, '/cap/home.jpg', { x: 210, y: 110, w: 1500, h: 1010, a: 0, from: 900, scroll: (t) => at(t, 1.4, d - 1.6, inOut) * 1500 })],
  work: (s, d) => {
    const frame = browser(s, '/cap/work0.jpg', { x: 210, y: 70, w: 1500, h: 984, a: -2 });
    const view = s.querySelector('.view');
    const shots = [1, 2, 3].map((i) => {
      const img = document.createElement('img');
      img.src = `/cap/work${i}.jpg`;
      img.style.cssText = 'position:absolute;inset:0';
      view.append(img);
      return img;
    });
    const cursor = el(s, '<svg viewBox="0 0 24 24" width="46" height="46"><path d="M4 2l15 11.5-6.6 1L16 21.6l-2.9 1.4-3.5-7.1L4.6 20z" fill="#131c33" stroke="#fff" stroke-width="1.4"/></svg>', px({ left: 0, top: 0 }));
    const ys = [151, 213, 275, 336].map((y) => 70 + 46 + (y * 1500) / 1440);
    const step = (d - 0.2) / 4;
    return [frame, (t) => {
      let y = ys[0];
      shots.forEach((img, i) => {
        const a = (i + 1) * step;
        y = mix(y, ys[i + 1], at(t, a - 0.28, 0.3, inOut));
        img.style.clipPath = `inset(0 0 ${mix(100, 0, at(t, a, 0.45))}% 0)`;
      });
      cursor.style.transform = `translate(${mix(1100, 620, at(t, 0, 0.6))}px, ${mix(900, y, at(t, 0, 0.6))}px)`;
    }];
  },
  projects: (s) => [wall(s, { x: 820, w: 1060, speed: 95 }), line(s, '12', { left: 110, top: 250, fontSize: 420, color: '#7a1f35' }, 0.1), line(s, 'projects', { left: 130, top: 650, fontSize: 132 }, 0.3)],
  tech: (s) => [bands(s, timeline.tech, { y: 170, size: 196, colors: ['#ffffff', '#f4a6b6', '#7f9be0'], speed: 190 })],
  certs: (s) => [line(s, '9', { left: 130, top: 170, fontSize: 520, color: '#7a1f35' }, 0.05), line(s, 'Google', { left: 150, top: 660, fontSize: 100 }, 0.2), line(s, 'certificates', { left: 150, top: 766, fontSize: 100 }, 0.28), certificates(s, 0.1, { x: 1020, y: 270, w: 660 })],
  themes: (s, d) => {
    const light = browser(s, '/cap/projects.jpg', { x: 210, y: 110, w: 1500, h: 1010, a: -1, scroll: (t) => 330 + t * 120 });
    const night = el(s, '<div style="inset:0;background:#0b1020"></div>');
    const dark = browser(night, '/cap/projects-dark.jpg', { x: 210, y: 110, w: 1500, h: 1010, dark: true, a: -1, scroll: (t) => 330 + t * 120 });
    night.firstElementChild.style.position = 'absolute';
    return [light, dark, (t) => {
      const e = mix(-20, 120, at(t, d * 0.28, 1.1, inOut));
      night.style.clipPath = `polygon(0 0, ${e + 12}% 0, ${e - 12}% 100%, 0 100%)`;
    }];
  },
  phones: (s) => [line(s, 'On every', { left: 110, top: 390, fontSize: 116 }, 0.1), line(s, 'screen', { left: 110, top: 516, fontSize: 116, color: '#7a1f35' }, 0.22), phone(s, '/cap/m-ham.jpg', { x: 790, y: 190, w: 330, h: 714, a: 0.1, pan: 90 }), phone(s, '/cap/m-home.jpg', { x: 1140, y: 90, w: 380, h: 822, a: 0, pan: 150 }), phone(s, '/cap/m-skills.jpg', { x: 1540, y: 190, w: 330, h: 714, a: 0.2, pan: 110 })],
  end: (s) => {
    const b = brand(s, { left: 118, top: 110, fontSize: 60 }, '#f7c4ce');
    return [weave(s, 0.9), line(s, 'Have a project', { left: 110, top: 330, fontSize: 176 }, 0.15, 1.3), line(s, 'in mind?', { left: 110, top: 510, fontSize: 176 }, 0.3, 1.3), address(s, { left: 122, top: 750, fontSize: 52, fontWeight: 600 }, 1.1), (t) => { b.style.opacity = at(t, 0.5, 0.8); }];
  },
  /* intro only */
  souqly: (s, d) => [line(s, 'Souqly', { left: 110, top: 270, fontSize: 160 }, 0.1), note(s, 'A marketplace where every<br>shop gets its own store', { left: 116, top: 470 }, 0.5), note(s, 'English, Urdu and Arabic', { left: 116, top: 600, fontWeight: 650, color: '#7a1f35' }, d * 0.45), browser(s, '/cap/souqly.jpg', { x: 860, y: 110, w: 1180, h: 800, a: 0.1, from: 700, scroll: (t) => at(t, 1.4, d * 0.5, inOut) * 240 })],
  hamjamaat: (s, d) => [line(s, 'Hamjamaat', { left: 110, top: 280, fontSize: 118 }, 0.1), note(s, 'The whole BSCS degree<br>in one place', { left: 116, top: 440 }, 0.5), ...['Notes', 'Quizzes', 'Coding labs', 'AI tutor'].map((w, i) => note(s, w, { left: 116 + (i % 2) * 260, top: 590 + Math.floor(i / 2) * 64, fontWeight: 650, color: '#f4a6b6' }, d * 0.5 + i * 0.45)), (() => {
    const node = el(s, '<div class="shot" style="box-shadow:0 50px 90px -40px rgba(0,0,0,.7)"><img src="/covers/hamjamaat.jpg"></div>', px({ left: 930, top: 130, width: 1180, height: 738 }));
    return (t) => { const p = at(t, 0.1, 1.3); node.style.transform = `translateY(${mix(800, 0, p)}px) scale(${mix(0.94, 1 + t * 0.006, p)})`; };
  })()],
  more: (s) => [wall(s, { x: 760, w: 1130, speed: 55 }), line(s, '12', { left: 110, top: 190, fontSize: 380, color: '#7a1f35' }, 0.1), line(s, 'projects', { left: 128, top: 560, fontSize: 116 }, 0.3), note(s, 'Most are live. Open one and try it.', { left: 134, top: 716, fontSize: 32 }, 1)],
  techCerts: (s, d, at2) => {
    const top = el(s, '<div style="inset:0;background:#eef2f8;color:#131c33;z-index:2"></div>');
    const parts = SCENES.certs(top).map((f) => (t) => f(t - at2));
    [...top.children].forEach((n) => { n.style.position = 'absolute'; });
    return [bands(s, timeline.tech.map((r) => r), { y: 130, size: 176, colors: ['#ffffff', '#f4a6b6', '#7f9be0'], speed: 150 }), ...parts, (t) => diamond(top, at(t, at2 - 0.35, 0.8, inOut))];
  },
};

/** A scene opens through a growing diamond, the shape of the weave. */
function diamond(node, p) {
  node.style.visibility = p > 0 ? 'visible' : 'hidden';
  const k = p * 102;
  node.style.clipPath = p >= 1 ? 'none' : `polygon(50% ${50 - k}%, ${50 + k}% 50%, 50% ${50 + k}%, ${50 - k}% 50%)`;
}

const list = timeline.cuts[cut].scenes;
const built = list.map((s, i) => {
  const node = el(stage, `<section class="scene ${s.tone}"></section>`);
  const end = list[i + 1]?.start ?? timeline.cuts[cut].duration;
  return { ...s, node, end, parts: SCENES[s.type](node, end - s.start, s.second ? s.second - s.start : 0) };
});

window.seek = (t) => {
  built.forEach((s, i) => {
    const next = built[i + 1];
    const live = t >= s.start - 0.35 && (!next || t < next.start + 0.5);
    if (!live) {
      s.node.style.visibility = 'hidden';
      return;
    }
    if (i === 0) s.node.style.visibility = 'visible';
    else diamond(s.node, at(t, s.start - 0.35, 0.8, inOut));
    s.parts.forEach((draw) => draw(t - s.start));
  });
};
await document.fonts.load('700 100px Archivo');
await Promise.all([...document.images].map((i) => i.decode().catch(() => { throw new Error(`missing image ${i.src}`); })));
seek(Number(query.get('t') || 0));
window.ready = true;
if (query.has('play')) {
  const t0 = performance.now();
  const loop = () => { seek((performance.now() - t0) / 1000); requestAnimationFrame(loop); };
  loop();
}
