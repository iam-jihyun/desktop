// 일부러 조금 촌스러운 3D 젖소 (2000년대 클립아트 렌더 느낌) + 젖소를 잡아가는 UFO
// 순서: 풀밭에 서 있음 → UFO가 날아옴 → 빛을 쏴서 젖소를 빨아올림 → 날아감 → 젖소가 하늘에서 툭 떨어져 돌아옴 (반복)
// 젖소를 누르면 바로 UFO가 옴.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('cow3d');
if (canvas) {
  try { start(); } catch (e) { canvas.remove(); }
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  // 빛: 하늘색 위 + 풀색 아래 + 강한 정면 조명 → 반들반들
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x5f8a2a, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 0.8); rim.position.set(-4, 2, -3); scene.add(rim);

  const shiny = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, shininess: 70, specular: 0x666666, ...extra });
  const ball = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat); m.scale.set(sx, sy, sz); return m; };
  const tube = (r1, r2, h, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24), mat);

  /* ---------- 젖소 ---------- */
  const tex = (() => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#f3ede6'; g.fillRect(0, 0, 1024, 512);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#1c1b1d';
    for (let i = 0; i < 13; i++) {
      const x = rnd() * 1024, y = 90 + rnd() * 330, r = 40 + rnd() * 60;
      for (let k = 0; k < 7; k++) {
        g.beginPath();
        g.ellipse(x + (rnd() - .5) * r * 1.4, y + (rnd() - .5) * r, r * (.45 + rnd() * .5), r * (.35 + rnd() * .4), rnd() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const M = {
    hide: shiny(0xffffff, { map: tex }), black: shiny(0x232225), white: shiny(0xf3ede6),
    pink: shiny(0xf1b3ad, { shininess: 90 }), hoof: shiny(0x4a4448), horn: shiny(0xe8e1cf, { shininess: 100 }),
    eye: shiny(0xffffff, { shininess: 120 }), pupil: shiny(0x111111, { shininess: 150, specular: 0xffffff }),
  };

  const cow = new THREE.Group();      // 위치·크기 담당
  const cowBody = new THREE.Group();  // 기울기·회전 담당
  cow.add(cowBody);
  cowBody.add(ball(1, M.hide, 1.45, 1.05, 1.0));
  const belly = ball(0.9, M.white, 1.2, 0.8, 0.85); belly.position.set(0, -0.3, 0); cowBody.add(belly);

  const head = new THREE.Group(); head.position.set(1.6, 0.55, 0); cowBody.add(head);
  head.add(ball(0.55, M.black, 1.05, 0.95, 0.9));
  const blaze = ball(0.3, M.white, 0.6, 1.1, 0.7); blaze.position.set(0.32, 0.1, 0); head.add(blaze);
  const snout = ball(0.36, M.pink, 0.85, 0.7, 1.0); snout.position.set(0.5, -0.22, 0); head.add(snout);
  const pupils = [];
  [-1, 1].forEach(s => {
    const n = ball(0.05, M.black); n.position.set(0.78, -0.2, s * 0.12); head.add(n);
    const eye = ball(0.12, M.eye); eye.position.set(0.32, 0.18, s * 0.33); head.add(eye);
    const pu = ball(0.065, M.pupil); pu.position.set(0.41, 0.19, s * 0.36); head.add(pu); pupils.push(pu);
    const ear = ball(0.2, M.black, 0.5, 0.35, 1.2); ear.position.set(-0.05, 0.2, s * 0.6); ear.rotation.x = s * 0.4; head.add(ear);
    const inner = ball(0.13, M.pink, 0.3, 0.25, 1.0); inner.position.set(0.02, 0.2, s * 0.62); inner.rotation.x = s * 0.4; head.add(inner);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 16), M.horn);
    horn.position.set(-0.05, 0.5, s * 0.28); horn.rotation.x = s * 0.7; horn.rotation.z = -0.25; head.add(horn);
  });

  const legs = [];
  [[0.85, 0.45], [0.85, -0.45], [-0.85, 0.45], [-0.85, -0.45]].forEach(([x, z]) => {
    const leg = new THREE.Group(); leg.position.set(x, -0.55, z);
    const l = tube(0.17, 0.14, 1.0, M.white); l.position.y = -0.5; leg.add(l);
    const h = tube(0.15, 0.16, 0.2, M.hoof); h.position.y = -1.05; leg.add(h);
    leg.userData = { sx: x > 0 ? -1 : 1, sz: z > 0 ? -1 : 1 };
    cowBody.add(leg); legs.push(leg);
  });
  const udder = ball(0.3, M.pink, 1.1, 0.8, 1.0); udder.position.set(-0.45, -0.88, 0); cowBody.add(udder);
  [[-0.1, 0.12], [-0.1, -0.12], [0.12, 0.12], [0.12, -0.12]].forEach(([dx, dz]) => {
    const t = tube(0.04, 0.03, 0.18, M.pink); t.position.set(-0.45 + dx, -1.12, dz); cowBody.add(t);
  });
  const tail = new THREE.Group(); tail.position.set(-1.4, 0.3, 0); cowBody.add(tail);
  const tl = tube(0.04, 0.03, 0.9, M.white); tl.position.y = -0.45; tail.add(tl);
  const tuft = ball(0.1, M.black, 1, 1.6, 1); tuft.position.y = -0.95; tail.add(tuft);
  scene.add(cow);

  /* ---------- UFO + 외계인 ---------- */
  const ufo = new THREE.Group();
  const metal = new THREE.MeshPhongMaterial({ color: 0xb9c2cc, shininess: 140, specular: 0xffffff });
  ufo.add(ball(1.6, metal, 1, 0.26, 1));
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.09, 12, 48), new THREE.MeshPhongMaterial({ color: 0x7d8794, shininess: 120, specular: 0xffffff }));
  rimRing.rotation.x = Math.PI / 2; ufo.add(rimRing);
  const under = ball(0.75, new THREE.MeshPhongMaterial({ color: 0x9be86a, emissive: 0x4fbf1a, shininess: 60 }), 1, 0.3, 1); under.position.y = -0.3; ufo.add(under);
  // 유리 돔 안의 초록 외계인
  const alien = new THREE.Group(); alien.position.y = 0.3; ufo.add(alien);
  const green = shiny(0x7be05a, { shininess: 90 });
  const aHead = ball(0.42, green, 1, 1.15, 0.95); aHead.position.y = 0.35; alien.add(aHead);
  [-1, 1].forEach(s => {
    const e = ball(0.15, shiny(0x0a0a0a, { shininess: 160, specular: 0xffffff }), 0.7, 1.15, 0.5);
    e.position.set(s * 0.17, 0.4, 0.33); e.rotation.z = s * -0.45; alien.add(e);
    const ant = tube(0.02, 0.02, 0.35, green); ant.position.set(s * 0.16, 0.85, 0); ant.rotation.z = s * -0.35; alien.add(ant);
    const tip = ball(0.06, shiny(0xffe14a, { emissive: 0x806000 })); tip.position.set(s * 0.23, 1.02, 0); alien.add(tip);
  });
  const dome = ball(0.85, new THREE.MeshPhongMaterial({ color: 0xaee9ff, transparent: true, opacity: 0.38, shininess: 200, specular: 0xffffff }), 1, 0.9, 1);
  dome.position.y = 0.2; ufo.add(dome);
  // 테두리 깜빡이 불빛
  const bulbs = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const b = ball(0.09, new THREE.MeshBasicMaterial({ color: [0xff4b4b, 0xffe14a, 0x4bd2ff][i % 3] }));
    b.position.set(Math.cos(a) * 1.45, -0.08, Math.sin(a) * 1.45); ufo.add(b); bulbs.push(b);
  }
  // 빨아올리는 빛기둥
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 1.7, 1, 40, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xf7ff9a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  );
  scene.add(beam);
  scene.add(ufo);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ color: 0x1f3a08, transparent: true, opacity: 0.25 }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);

  /* ---------- 화면 크기에 맞추기 ---------- */
  let GROUND = -3, HOVER = 2.5, TOP = 6, RIGHT = 4;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(20)) * camera.position.z;
    GROUND = -halfH + 0.6;          // 화면 아래쪽 풀밭
    HOVER = halfH - 1.6;            // UFO가 멈추는 높이
    TOP = halfH + 2.5;              // 화면 밖 위
    RIGHT = halfH * camera.aspect + 3;
  };
  new ResizeObserver(resize).observe(canvas); resize();

  /* ---------- 순서 ---------- */
  const T = { idle: 6, arrive: 2, beamOn: 0.5, lift: 3, beamOff: 0.4, leave: 1.4, empty: 1.6, drop: 1.1, settle: 1 };
  const order = Object.keys(T);
  const LOOP = order.reduce((a, k) => a + T[k], 0);
  const at = {}; order.reduce((a, k) => (at[k] = a, a + T[k]), 0);
  const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ph = (t, k) => clamp((t - at[k]) / T[k]);

  const COW_S = 0.78, LEG_H = 1.35;   // 몸통 중심 → 발굽 바닥 거리
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let clock = 0, last = performance.now();

  // 젖소를 누르면 바로 UFO 등장
  document.getElementById('desk').addEventListener('click', e => {
    if (e.target.closest('.win, .taskbar, .dfolder, .start, .results') || clock >= T.idle) return;
    const p = cow.position.clone().project(camera), r = canvas.getBoundingClientRect();
    const x = r.left + (p.x + 1) / 2 * r.width, y = r.top + (1 - p.y) / 2 * r.height;
    if (Math.hypot(e.clientX - x, e.clientY - y) < r.width * 0.22) clock = T.idle - 0.01;
  });

  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!still) clock = (clock + dt) % LOOP;
    const t = still ? 1 : clock, w = now / 1000;
    const standY = GROUND + LEG_H * COW_S;

    // 기본: 서 있는 젖소
    cow.visible = true;
    cow.scale.setScalar(COW_S);
    cow.position.set(0, standY, 0);
    cowBody.rotation.set(0, -0.55, 0);
    head.rotation.set(0, 0, Math.sin(w * 1.6) * 0.06 - 0.05);
    tail.rotation.set(Math.sin(w * 2.2) * 0.3, 0, -0.2);
    legs.forEach(l => l.rotation.set(0, 0, 0));
    pupils.forEach(p => { p.position.y = 0.19; });
    shadow.visible = true; shadow.position.set(0, GROUND + 0.02, 0); shadow.scale.set(1.3, 1, 0.7);
    beam.material.opacity = 0; beam.visible = false;
    ufo.visible = false;

    const ufoAt = (x, y) => { ufo.visible = true; ufo.position.set(x, y, 0); };
    const hoverWobble = () => { ufo.rotation.z = Math.sin(w * 2) * 0.06; ufo.rotation.x = 0.18 + Math.cos(w * 1.7) * 0.04; };
    bulbs.forEach((b, i) => { b.visible = Math.floor(w * 6 + i) % 3 !== 0; });
    alien.rotation.y = Math.sin(w * 1.5) * 0.5;

    if (t >= at.arrive && t < at.leave) {
      // 날아오기
      const k = ease(ph(t, 'arrive'));
      ufoAt(RIGHT * (1 - k), TOP + (HOVER - TOP) * k);
      hoverWobble();
      // 젖소가 위를 쳐다봄
      head.rotation.z = 0.35 * k; pupils.forEach(p => { p.position.y = 0.19 + 0.05 * k; });
    }
    if (t >= at.beamOn && t < at.leave) {
      const on = ph(t, 'beamOn') * (1 - ph(t, 'beamOff'));
      beam.visible = true;
      beam.material.opacity = 0.45 * on + Math.sin(w * 20) * 0.04 * on;
      const topY = HOVER - 0.35, botY = GROUND;
      beam.scale.set(1, topY - botY, 1); beam.position.set(0, (topY + botY) / 2, 0);
    }
    if (t >= at.lift && t < at.beamOff + T.beamOff) {
      // 빨려 올라감: 버둥거리며 빙글, 점점 작아짐
      const k = ease(ph(t, 'lift'));
      const topY = HOVER - 0.4;
      cow.position.y = standY + (topY - standY) * k;
      cow.scale.setScalar(COW_S * (1 - 0.75 * k));
      cowBody.rotation.set(Math.sin(w * 3) * 0.3 * k, -0.55 + k * 4, 0.5 * k);
      legs.forEach((l, i) => l.rotation.set(Math.sin(w * 14 + i) * 0.5 * k, 0, l.userData.sx * 0.5 * k));
      head.rotation.z = 0.35;
      shadow.scale.set(1.3 * (1 - k), 1, 0.7 * (1 - k));
      if (ph(t, 'lift') >= 1) cow.visible = false;
    }
    if (t >= at.beamOff && t < at.empty) { cow.visible = false; shadow.visible = false; }
    if (t >= at.leave && t < at.empty) {
      // 휙 날아가기
      const k = ph(t, 'leave') ** 2;
      ufoAt(-RIGHT * 1.4 * k, HOVER + (TOP + 2 - HOVER) * k);
      ufo.rotation.z = 0.4 * k; ufo.rotation.x = 0.18;
    }
    if (t >= at.empty && t < at.drop) { cow.visible = false; shadow.visible = false; }
    if (t >= at.drop && t < at.settle) {
      // 하늘에서 툭 떨어져 돌아옴
      const k = ph(t, 'drop');
      cow.position.y = TOP + (standY - TOP) * k * k;
      cowBody.rotation.set(0, -0.55, (1 - k) * 2.5);
      legs.forEach((l, i) => l.rotation.set(Math.sin(w * 16 + i) * 0.4 * (1 - k), 0, l.userData.sx * 0.4 * (1 - k)));
      shadow.scale.set(1.3 * k, 1, 0.7 * k);
    }
    if (t >= at.settle) {
      // 쿵! 납작했다가 원래대로
      const k = ph(t, 'settle');
      const sq = Math.sin(k * Math.PI * 3) * (1 - k) * 0.25;
      cow.scale.set(COW_S * (1 + sq), COW_S * (1 - sq), COW_S * (1 + sq));
      cow.position.y = standY - sq * 0.5;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
