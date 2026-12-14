// 일부러 조금 촌스러운 3D 젖소 (2000년대 클립아트 렌더 느낌) + 젖소를 잡아가는 UFO
// 젖소는 풀밭을 돌아다니며 풀을 뜯음. 마우스를 움직이면 고개를 돌려 쳐다보고,
// 젖소 위에 올리거나 누르면 멈춰서 우리를 봄. 끌면 이리저리 돌릴 수 있음.
// 가끔 UFO가 와서 잡아가고, 조금 뒤 하늘에서 툭 떨어져 돌아옴.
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
  const spin = new THREE.Group();     // 마우스로 돌리는 회전
  const cowBody = new THREE.Group();  // 걷는 방향
  spin.position.y = -0.2; cowBody.position.y = 0.2;
  // 잡아당기면 늘어나는 층: gooA(방향 돌림) > gooB(그 방향으로 늘림) > gooC(방향 되돌림)
  const gooA = new THREE.Group(), gooB = new THREE.Group(), gooC = new THREE.Group();
  cow.add(gooA); gooA.add(gooB); gooB.add(gooC); gooC.add(spin); spin.add(cowBody);
  cowBody.add(ball(1, M.hide, 1.45, 1.05, 1.0));
  const belly = ball(0.9, M.white, 1.2, 0.8, 0.85); belly.position.set(0, -0.3, 0); cowBody.add(belly);

  const head = new THREE.Group(); head.position.set(1.6, 0.55, 0); cowBody.add(head);
  head.add(ball(0.55, M.black, 1.05, 0.95, 0.9));
  const blaze = ball(0.3, M.white, 0.6, 1.1, 0.7); blaze.position.set(0.32, 0.1, 0); head.add(blaze);
  const snout = ball(0.36, M.pink, 0.85, 0.7, 1.0); snout.position.set(0.5, -0.22, 0); head.add(snout);
  const pupils = [], eyes = [], cheeks = [];
  [-1, 1].forEach(s => {
    const n = ball(0.05, M.black); n.position.set(0.78, -0.2, s * 0.12); head.add(n);
    const eye = ball(0.12, M.eye); eye.position.set(0.32, 0.18, s * 0.33); head.add(eye); eyes.push(eye);
    // 쓰다듬으면 볼이 발그레
    const ck = ball(0.1, shiny(0xff7f9e, { emissive: 0x6a1020 }), 0.5, 0.6, 0.9); ck.position.set(0.38, -0.04, s * 0.4); ck.visible = false; head.add(ck); cheeks.push(ck);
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
  // 젖은 작아서 누르기 어려우니 보이지 않는 큰 판정 공을 둠
  const udderHit = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  udderHit.position.set(-0.45, -0.95, 0); cowBody.add(udderHit);
  const teats = [];
  [[-0.1, 0.12], [-0.1, -0.12], [0.12, 0.12], [0.12, -0.12]].forEach(([dx, dz]) => {
    const t = tube(0.04, 0.03, 0.18, M.pink); t.position.set(-0.45 + dx, -1.12, dz); cowBody.add(t); teats.push(t);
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

  // 놀랄 때 머리 위에 뜨는 느낌표
  const bang = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.font = 'italic 900 112px Arial Black, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 12; g.strokeStyle = '#fff'; g.strokeText('!', 64, 68);
    g.fillStyle = '#e8261c'; g.fillText('!', 64, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
    sp.scale.set(1.1, 1.1, 1); sp.visible = false; sp.renderOrder = 5; scene.add(sp);
    return sp;
  })();

  // 쓰다듬을 때 몽글몽글 올라가는 하트
  const heartTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.beginPath(); g.moveTo(64, 112);
    g.bezierCurveTo(10, 76, 6, 40, 30, 26); g.bezierCurveTo(48, 16, 60, 28, 64, 40);
    g.bezierCurveTo(68, 28, 80, 16, 98, 26); g.bezierCurveTo(122, 40, 118, 76, 64, 112); g.closePath();
    g.lineWidth = 10; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#ff4f8b'; g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(40, 42, 9, 6, -0.6, 0, Math.PI * 2); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const hearts = [];
  function spawnHeart(p) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, depthTest: false, transparent: true }));
    sp.renderOrder = 6; sp.position.set(p.x + (Math.random() - 0.5) * 0.7, p.y + 0.5, p.z + 0.4);
    sp.userData = { life: 0, dx: (Math.random() - 0.5) * 0.5, k: 0.35 + Math.random() * 0.25, ph: Math.random() * 6 };
    scene.add(sp); hearts.push(sp);
  }
  function heartTick(dt) {
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i], u = h.userData; u.life += dt;
      if (u.life > 1.4) { scene.remove(h); h.material.dispose(); hearts.splice(i, 1); continue; }
      h.position.y += dt * 1.1; h.position.x += (u.dx + Math.sin(u.life * 6 + u.ph) * 0.4) * dt;
      const pop = Math.min(1, u.life / 0.18);
      h.scale.setScalar(u.k * (0.4 + 0.6 * pop) * (1 + 0.1 * Math.sin(u.life * 12)));
      h.material.opacity = u.life > 0.9 ? 1 - (u.life - 0.9) / 0.5 : 1;
    }
  }

  /* ---------- 화면 크기에 맞추기 ---------- */
  let GROUND = -3, HOVER = 2.5, TOP = 6, RIGHT = 4, ROAM = 4;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfH = Math.tan(THREE.MathUtils.degToRad(20)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    GROUND = -halfH + 0.6;
    HOVER = halfH - 1.6;
    TOP = halfH + 2.5;
    RIGHT = halfW + 3;
    ROAM = Math.max(0.6, Math.min(halfW - 1.8, 7));
  };
  new ResizeObserver(resize).observe(canvas); resize();

  const COW_S = 0.78, LEG_H = 1.35;
  const standY = () => GROUND + LEG_H * COW_S;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const yawTo = (dx, dz) => Math.atan2(-dz, dx);   // 젖소 머리는 +x 방향

  /* ---------- 상태 ---------- */
  const st = {
    mode: 'walk',           // walk · graze · look · drag · abduct
    x: 0, z: 0, yaw: -0.5,  // 위치·몸 방향
    tx: 0, tz: 0,           // 걸어갈 곳
    timer: 2,               // 지금 행동 남은 시간
    phase: 0,               // 걸음
    lookUntil: 0, moveAt: -9,
    ufoIn: 16,              // 다음 UFO까지
    ab: 0,                  // 납치 진행 시간
    vx: 0, vy: 0,           // 돌리기 관성
  };
  const pickTarget = () => { st.tx = (Math.random() * 2 - 1) * ROAM; st.tz = -2.5 + Math.random() * 3.5; };
  pickTarget();

  /* ---------- 마우스·터치 ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), pWorld = new THREE.Vector3(0, 0, 6);
  const desk = document.getElementById('desk');
  const blocked = e => e.target.closest('.win, .taskbar, .dfolder, .start, .results');
  const setNdc = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    // 화면 앞쪽(z=5) 평면 위의 점 = 우리 눈 위치
    const t = (5 - ray.ray.origin.z) / ray.ray.direction.z;
    pWorld.copy(ray.ray.origin).addScaledVector(ray.ray.direction, t);
  };
  const hitCow = () => cow.visible && st.mode !== 'abduct' && ray.intersectObject(cow, true).length > 0;
  let drag = null;
  // 쓰담쓰담: 젖소 위에서 손을 왔다 갔다 문지르면 기분 좋아함
  const pet = { amt: 0, until: 0, x: 0, y: 0, heartIn: 0 };
  const rub = (d, now) => {
    pet.amt = Math.min(500, pet.amt + d);
    if (pet.amt > 200) { pet.until = now + 0.9; st.ufoIn = Math.max(st.ufoIn, 3); }
  };
  desk.addEventListener('pointermove', e => {
    setNdc(e); const now = performance.now() / 1000; st.moveAt = now;
    const md = Math.hypot(e.clientX - pet.x, e.clientY - pet.y); pet.x = e.clientX; pet.y = e.clientY;
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 0) drag.moved = true;
      drag.vx = dx; drag.vy = dy;
      // 누른 채로 제자리에서 문지르면 = 쓰담 (멀리 끌면 늘어나기)
      drag.path += Math.hypot(dx, dy);
      const net = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
      if (!drag.far && net > 90) drag.far = true;
      if (!drag.far && drag.path > 160) { drag.petting = true; rub(Math.hypot(dx, dy), now); goo.tx = goo.ty = 0; return; }
      // 잡은 곳에서 손가락까지 = 늘어나는 길이 (젖소 크기 기준)
      const hit = planeAt(cow.position.z);
      goo.tx = (hit.x - drag.gx) / COW_S; goo.ty = (hit.y - drag.gy) / COW_S;
      const L = Math.hypot(goo.tx, goo.ty), MAX = 3.2;
      if (L > MAX) { goo.tx *= MAX / L; goo.ty *= MAX / L; }
      return;
    }
    if (blocked(e)) { desk.classList.remove('cow-hover'); return; }
    const over = hitCow();
    desk.classList.toggle('cow-hover', over);
    if (over && st.mode !== 'drag') { look(2); if (md < 120) rub(md, now); }
  });
  desk.addEventListener('pointerdown', e => {
    if (blocked(e) || e.button) return;
    setNdc(e);
    if (!hitCow()) return;
    // 젖을 누르면 우유가 쭉!
    if (cow.visible && ray.intersectObjects([udderHit, udder, ...teats], false).length) { squirt(); look(2); e.preventDefault(); return; }
    const g = planeAt(cow.position.z);
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, path: 0, id: e.pointerId, moved: false, gx: g.x, gy: g.y, vx: 0, vy: 0 };
    pet.x = e.clientX; pet.y = e.clientY;
    st.mode = 'drag'; st.vx = st.vy = 0;
    desk.classList.add('cow-drag');
    try { desk.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    // 놓으면 고무줄처럼 띠요옹 (휙 던지면 살짝 돌기도 함)
    goo.tx = goo.ty = 0;
    // 늘어난 만큼 튕기면서 빙글 돌아감 (늘리기 + 돌리기 둘 다)
    if (drag.petting && !drag.far) st.vx = st.vy = 0;
    else {
      st.vx = clamp(goo.x * 0.05 + drag.vx * 0.004, -0.25, 0.25);
      st.vy = clamp(-goo.y * 0.03, -0.12, 0.12);
    }
    drag = null; desk.classList.remove('cow-drag');
    look(2.5);
  };
  desk.addEventListener('pointerup', endDrag);
  desk.addEventListener('pointercancel', endDrag);

  const goo = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };

  /* ---------- 우유 ---------- */
  const milkMat = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x777777, shininess: 120, specular: 0xffffff });
  const milkGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const drops = [], puddles = [];
  const tw = new THREE.Vector3();
  let milkFor = 0;
  function squirt() {
    milkFor = 0.9;                                   // 0.9초 동안 쭉쭉
    udder.userData.squish = 1;
  }
  function spawnDrop() {
    const t = teats[(Math.random() * teats.length) | 0];
    t.getWorldPosition(tw);
    const m = new THREE.Mesh(milkGeo, milkMat);
    const k = COW_S * (0.7 + Math.random() * 0.6);
    m.scale.setScalar(k); m.position.copy(tw);
    m.userData = { vx: (Math.random() - 0.5) * 1.2, vy: -0.5 - Math.random() * 0.8, vz: 1.2 + Math.random() * 1.0, k };
    scene.add(m); drops.push(m);
  }
  function milkTick(dt) {
    if (milkFor > 0) { milkFor -= dt; for (let i = 0; i < 3; i++) spawnDrop(); }
    const sq = udder.userData.squish || 0;
    if (sq > 0) { udder.userData.squish = Math.max(0, sq - dt * 3); const q = udder.userData.squish * 0.25; udder.scale.set(1.1 * (1 + q), 0.8 * (1 - q), 1.0 * (1 + q)); }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i], u = d.userData;
      u.vy -= 9.8 * dt;
      d.position.x += u.vx * dt; d.position.y += u.vy * dt; d.position.z += u.vz * dt;
      d.scale.set(u.k * 0.8, u.k * 1.4, u.k * 0.8);
      if (d.position.y <= GROUND + 0.03) {
        scene.remove(d); drops.splice(i, 1);
        if (puddles.length < 40) {
          const p = new THREE.Mesh(milkGeo, milkMat);
          p.position.set(d.position.x, GROUND + 0.02, d.position.z);
          p.userData = { life: 2.2, k: u.k * (1.2 + Math.random()) };
          p.scale.set(p.userData.k * 1.6, p.userData.k * 0.12, p.userData.k * 1.6);
          scene.add(p); puddles.push(p);
        }
      }
    }
    for (let i = puddles.length - 1; i >= 0; i--) {
      const p = puddles[i]; p.userData.life -= dt;
      if (p.userData.life <= 0) { scene.remove(p); puddles.splice(i, 1); continue; }
      const f = Math.min(1, p.userData.life / 0.6), k = p.userData.k;
      p.scale.set(k * 1.6 * (2 - f), k * 0.12 * f, k * 1.6 * (2 - f));
    }
  }
  // 확인용: 젖소가 화면 어디 있는지 (px)
  window.cowUdderAt = () => { const v = new THREE.Vector3(); udder.getWorldPosition(v); v.project(camera); const r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
  window.cowAt = () => { const v = cow.position.clone().project(camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
  const planeAt = z => {
    const t = (z - ray.ray.origin.z) / ray.ray.direction.z;
    return ray.ray.origin.clone().addScaledVector(ray.ray.direction, t);
  };
  const qa = new THREE.Quaternion(), ax = new THREE.Vector3();
  function turn(dx, dy) {
    qa.setFromAxisAngle(ax.set(0, 1, 0), dx); spin.quaternion.premultiply(qa);
    qa.setFromAxisAngle(ax.set(1, 0, 0), dy); spin.quaternion.premultiply(qa);
  }
  function look(sec) {
    if (st.mode === 'abduct' || st.mode === 'drag' && drag) return;
    st.mode = 'look'; st.lookUntil = performance.now() / 1000 + sec;
  }

  /* ---------- UFO 순서 ---------- */
  const T = { arrive: 2, beamOn: 0.5, lift: 3, beamOff: 0.4, leave: 1.4, empty: 1.8, drop: 1.1, settle: 1 };
  const order = Object.keys(T);
  const AB = order.reduce((a, k) => a + T[k], 0);
  const at = {}; order.reduce((a, k) => (at[k] = a, a + T[k]), 0);
  const ph = (t, k) => clamp((t - at[k]) / T[k], 0, 1);

  const headWorld = new THREE.Vector3(), up = new THREE.Quaternion();
  let last = performance.now();

  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const w = now / 1000;
    const gy = standY();
    let legSwing = 0, headYaw = 0, headPitch = Math.sin(w * 1.6) * 0.06 - 0.05;
    let bob = 0, squash = 0;

    // UFO 기본값
    ufo.visible = false; beam.visible = false; beam.material.opacity = 0;
    bulbs.forEach((b, i) => { b.visible = Math.floor(w * 6 + i) % 3 !== 0; });
    alien.rotation.y = Math.sin(w * 1.5) * 0.5;
    cow.visible = true; cow.scale.setScalar(COW_S);
    bang.visible = false; pupils.forEach(p => p.scale.setScalar(1));
    shadow.visible = true;
    let cy = gy, shadowK = 1;

    if (!still) {
      if (st.mode !== 'abduct' && st.mode !== 'drag') {
        st.ufoIn -= dt;
        if (st.ufoIn <= 0) { st.mode = 'abduct'; st.ab = 0; spin.quaternion.identity(); }
      }

      if (st.mode === 'walk') {
        const dx = st.tx - st.x, dz = st.tz - st.z, d = Math.hypot(dx, dz);
        if (d < 0.15) { st.mode = 'graze'; st.timer = 2 + Math.random() * 3; }
        else {
          const want = yawTo(dx, dz);
          st.yaw += wrap(want - st.yaw) * Math.min(1, dt * 3);
          if (Math.abs(wrap(want - st.yaw)) < 0.6) {
            const sp = 1.1 * dt;
            st.x += Math.cos(st.yaw) * sp; st.z -= Math.sin(st.yaw) * sp;
            st.phase += dt * 7;
          }
          legSwing = Math.sin(st.phase) * 0.45; bob = Math.abs(Math.sin(st.phase)) * 0.06;
        }
      } else if (st.mode === 'graze') {
        st.timer -= dt; headPitch = -0.55 + Math.sin(w * 5) * 0.05;
        if (st.timer <= 0) { pickTarget(); st.mode = 'walk'; }
      } else if (st.mode === 'look') {
        // 우리(카메라) 쪽으로 몸을 돌림
        const want = yawTo(-st.x * 0.3, camera.position.z - st.z) + 0.55;
        st.yaw += wrap(want - st.yaw) * Math.min(1, dt * 4);
        if (w > st.lookUntil) { st.mode = 'walk'; pickTarget(); }
      }

      // 손을 뗀 뒤에도 조금 더 돌다가 천천히 바로 섬
      if (!drag) {
        if (Math.abs(st.vx) + Math.abs(st.vy) > 0.0005) { turn(st.vx, st.vy); st.vx *= 0.93; st.vy *= 0.93; }
        else spin.quaternion.slerp(up, Math.min(1, dt * 2.5));
      }

      // 고개: 마우스(손가락) 쪽 쳐다보기
      const tracking = st.mode === 'look' || st.mode === 'drag' || (w - st.moveAt < 2 && st.mode !== 'graze');
      if (tracking && st.mode !== 'abduct') {
        head.getWorldPosition(headWorld);
        const dx = pWorld.x - headWorld.x, dy = pWorld.y - headWorld.y, dz = pWorld.z - headWorld.z;
        const bodyYaw = st.yaw;
        headYaw = clamp(wrap(yawTo(dx, dz) - bodyYaw), -1.1, 1.1);
        headPitch = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.5, 0.7);
      }
    }

    // 납치
    if (st.mode === 'abduct') {
      st.ab += dt;
      const t = st.ab, k0 = ease(ph(t, 'arrive'));
      const ux = st.x, uz = st.z;
      const ufoAt = (x, y) => { ufo.visible = true; ufo.position.set(x, y, uz); };
      if (t < at.leave) {
        ufoAt(ux + RIGHT * (1 - k0), TOP + (HOVER - TOP) * k0);
        ufo.rotation.z = Math.sin(w * 2) * 0.06; ufo.rotation.x = 0.18 + Math.cos(w * 1.7) * 0.04;
        headYaw = 0; headPitch = 0;
        // 빛이 켜지는 순간 흠칫! 펄쩍 뛰고 위를 올려다봄
        if (t >= at.beamOn) {
          const k = clamp((t - at.beamOn) / 0.45, 0, 1);
          headPitch = 0.75;
          if (k < 1) { bob = Math.sin(k * Math.PI) * 0.55; squash = -Math.sin(k * Math.PI) * 0.12; }
          legSwing = k < 1 ? Math.sin(k * Math.PI) * 0.5 : 0;
          if (t < at.lift + 0.4) { bang.visible = true; bang.position.set(st.x + 0.6, cy + 1.9 + Math.sin(w * 30) * 0.04, st.z); }
          pupils.forEach(p => p.scale.setScalar(0.62));   // 빛을 받으면 동공이 작아짐
        }
        const on = ph(t, 'beamOn') * (1 - ph(t, 'beamOff'));
        if (on > 0) {
          beam.visible = true; beam.material.opacity = 0.45 * on + Math.sin(w * 20) * 0.04 * on;
          const topY = HOVER - 0.35, botY = GROUND;
          beam.scale.set(1, topY - botY, 1); beam.position.set(ux, (topY + botY) / 2, uz);
        }
      }
      if (t >= at.lift && t < at.beamOff) {
        const k = ease(ph(t, 'lift'));
        cy = gy + (HOVER - 0.4 - gy) * k;
        cow.scale.setScalar(COW_S * (1 - 0.75 * k));
        turn(0.08 * k, 0.03 * k);
        legSwing = Math.sin(w * 14) * 0.5 * k;
        shadowK = 1 - k;
      }
      if (t >= at.beamOff && t < at.drop) { cow.visible = false; shadow.visible = false; }
      if (t >= at.leave && t < at.empty) {
        const k = ph(t, 'leave') ** 2;
        ufoAt(ux - RIGHT * 1.6 * k, HOVER + (TOP + 3 - HOVER) * k);
        ufo.rotation.z = 0.4 * k; ufo.rotation.x = 0.18;
      }
      if (t >= at.empty && st.landX === undefined) { st.x = (Math.random() * 2 - 1) * ROAM * 0.8; st.z = -1 + Math.random() * 2; st.landX = 1; spin.quaternion.identity(); }
      if (t >= at.drop && t < at.settle) {
        const k = ph(t, 'drop');
        cy = TOP + (gy - TOP) * k * k;
        spin.quaternion.setFromAxisAngle(ax.set(0, 0, 1), (1 - k) * 2.5);
        legSwing = Math.sin(w * 16) * 0.4 * (1 - k);
        shadowK = k;
      }
      if (t >= at.settle) {
        const k = ph(t, 'settle');
        spin.quaternion.identity();
        squash = Math.sin(k * Math.PI * 3) * (1 - k) * 0.25;
      }
      if (t >= AB) { st.mode = 'look'; st.lookUntil = w + 2; st.ufoIn = 22 + Math.random() * 14; st.landX = undefined; }
    }

    // 쓰담쓰담 중: 눈 꼬옥 감고 볼 빨개지고 고개 갸웃, 꼬리 살랑, 하트 뿅뿅
    pet.amt = Math.max(0, pet.amt - dt * 260);
    const petting = w < pet.until && st.mode !== 'abduct' && cow.visible;
    let headRoll = 0, tailWag = Math.sin(w * 2.2) * 0.3;
    eyes.forEach(e => e.scale.setScalar(1));
    cheeks.forEach(c => { c.visible = petting; });
    if (petting) {
      if (st.mode === 'walk' || st.mode === 'graze') look(1.5);
      else if (st.mode === 'look') st.lookUntil = Math.max(st.lookUntil, w + 1.5);
      headRoll = Math.sin(w * 3) * 0.25;
      headPitch = 0.12 + Math.sin(w * 3) * 0.06;
      bob = Math.max(bob, Math.abs(Math.sin(w * 6)) * 0.04);
      tailWag = Math.sin(w * 16) * 0.7;
      eyes.forEach(e => e.scale.set(1, 0.16, 1.05));
      pupils.forEach(p => p.scale.set(1.3, 0.22, 1.3));
      pet.heartIn -= dt;
      if (pet.heartIn <= 0) { head.getWorldPosition(headWorld); spawnHeart(headWorld); pet.heartIn = 0.22 + Math.random() * 0.12; }
    }

    // 늘어남: 잡고 있으면 손 쪽으로 따라가고, 놓으면 스프링처럼 출렁이며 돌아옴
    {
      const k = drag ? 60 : 90, c = drag ? 14 : 5;
      goo.vx += ((goo.tx - goo.x) * k - goo.vx * c) * dt; goo.vy += ((goo.ty - goo.y) * k - goo.vy * c) * dt;
      goo.x += goo.vx * dt; goo.y += goo.vy * dt;
      const L = Math.hypot(goo.x, goo.y), ang = Math.atan2(goo.y, goo.x);
      const sx = 1 + L * 0.45, thin = 1 / Math.sqrt(sx);
      gooA.rotation.z = ang; gooC.rotation.z = -ang;
      gooB.scale.set(sx, thin, thin);
      gooA.position.set(goo.x * 0.5, goo.y * 0.5, 0);
    }

    // 적용
    cow.position.set(st.x, cy + bob - squash * 0.5, st.z);
    if (squash) cow.scale.set(COW_S * (1 + squash), COW_S * (1 - squash), COW_S * (1 + squash));
    cowBody.rotation.set(0, st.yaw, 0);
    head.rotation.y += (headYaw - head.rotation.y) * Math.min(1, dt * 8);
    head.rotation.z += (headPitch - head.rotation.z) * Math.min(1, dt * 8);
    head.rotation.x += (headRoll - head.rotation.x) * Math.min(1, dt * 8);
    tail.rotation.set(tailWag, 0, -0.2);
    legs.forEach((l, i) => l.rotation.set(0, 0, (i === 0 || i === 3 ? 1 : -1) * legSwing));
    shadow.position.set(st.x, GROUND + 0.02, st.z);
    shadow.scale.set(1.3 * shadowK, 1, 0.7 * shadowK);

    milkTick(dt); heartTick(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
