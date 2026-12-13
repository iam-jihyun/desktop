// 일부러 조금 촌스러운 3D 젖소 (2000년대 클립아트 렌더 느낌)
// 공·원기둥·원뿔로만 만들고, 반들반들한 플라스틱 빛을 줌. 공중에서 빙글빙글 떠다님.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('cow3d');
if (canvas) {
  try { start(); } catch (e) { canvas.remove(); }
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.2, 9);

  // 빛: 하늘색 위 + 풀색 아래 + 강한 정면 조명 → 반들반들
  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x5f8a2a, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 0.8); rim.position.set(-4, 2, -3); scene.add(rim);

  // 얼룩무늬 텍스처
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

  const shiny = (color, extra = {}) => new THREE.MeshPhongMaterial({ color, shininess: 70, specular: 0x666666, ...extra });
  const M = {
    hide: shiny(0xffffff, { map: tex }),
    black: shiny(0x232225),
    white: shiny(0xf3ede6),
    pink: shiny(0xf1b3ad, { shininess: 90 }),
    hoof: shiny(0x4a4448),
    horn: shiny(0xe8e1cf, { shininess: 100 }),
    eye: shiny(0xffffff, { shininess: 120 }),
    pupil: shiny(0x111111, { shininess: 150, specular: 0xffffff }),
  };
  const ball = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat); m.scale.set(sx, sy, sz); return m; };
  const tube = (r1, r2, h, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24), mat);

  const cow = new THREE.Group();

  // 몸통 (통통하게)
  const body = ball(1, M.hide, 1.45, 1.05, 1.0); cow.add(body);
  const belly = ball(0.9, M.white, 1.2, 0.8, 0.85); belly.position.set(0, -0.3, 0); cow.add(belly);

  // 머리
  const head = new THREE.Group(); head.position.set(1.6, 0.55, 0); cow.add(head);
  head.add(ball(0.55, M.black, 1.05, 0.95, 0.9));
  const blaze = ball(0.3, M.white, 0.6, 1.1, 0.7); blaze.position.set(0.32, 0.1, 0); head.add(blaze);
  const snout = ball(0.36, M.pink, 0.85, 0.7, 1.0); snout.position.set(0.5, -0.22, 0); head.add(snout);
  [-1, 1].forEach(s => {
    const n = ball(0.05, M.black); n.position.set(0.78, -0.2, s * 0.12); head.add(n);
    const eye = ball(0.12, M.eye); eye.position.set(0.32, 0.18, s * 0.33); head.add(eye);
    const pu = ball(0.065, M.pupil); pu.position.set(0.41, 0.19, s * 0.36); head.add(pu);
    const ear = ball(0.2, M.black, 0.5, 0.35, 1.2); ear.position.set(-0.05, 0.2, s * 0.6); ear.rotation.x = s * 0.4; head.add(ear);
    const inner = ball(0.13, M.pink, 0.3, 0.25, 1.0); inner.position.set(0.02, 0.2, s * 0.62); inner.rotation.x = s * 0.4; head.add(inner);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 16), M.horn);
    horn.position.set(-0.05, 0.5, s * 0.28); horn.rotation.x = s * 0.7; horn.rotation.z = -0.25; head.add(horn);
  });

  // 다리 4개 (밖으로 벌리고) + 발굽
  const legs = [];
  [[0.85, 0.45], [0.85, -0.45], [-0.85, 0.45], [-0.85, -0.45]].forEach(([x, z]) => {
    const leg = new THREE.Group(); leg.position.set(x, -0.55, z);
    const l = tube(0.17, 0.14, 1.0, M.white); l.position.y = -0.5; leg.add(l);
    const h = tube(0.15, 0.16, 0.2, M.hoof); h.position.y = -1.05; leg.add(h);
    leg.rotation.z = x > 0 ? -0.35 : 0.35; leg.rotation.x = z > 0 ? -0.25 : 0.25;
    cow.add(leg); legs.push(leg);
  });

  // 젖
  const udder = ball(0.3, M.pink, 1.1, 0.8, 1.0); udder.position.set(-0.45, -0.88, 0); cow.add(udder);
  [[-0.1, 0.12], [-0.1, -0.12], [0.12, 0.12], [0.12, -0.12]].forEach(([dx, dz]) => {
    const t = tube(0.04, 0.03, 0.18, M.pink); t.position.set(-0.45 + dx, -1.12, dz); cow.add(t);
  });

  // 꼬리
  const tail = new THREE.Group(); tail.position.set(-1.4, 0.3, 0); cow.add(tail);
  const tl = tube(0.04, 0.03, 0.9, M.white); tl.position.y = -0.45; tail.add(tl);
  const tuft = ball(0.1, M.black, 1, 1.6, 1); tuft.position.y = -0.95; tail.add(tuft);
  tail.rotation.z = -0.35;

  // 공중에 뜬 자세 (참고 그림처럼 비스듬히 누워서)
  cow.rotation.set(0.15, -0.5, 0.85);
  scene.add(cow);

  // 바닥 그림자 대신 살짝 동그란 그림자 판
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ color: 0x1f3a08, transparent: true, opacity: 0.22 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.6; shadow.scale.set(1.4, 1, 0.6); scene.add(shadow);

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t0 = performance.now(), spin = 0, boost = 0;
  // 누르면 한 바퀴 휙 돌기 (캔버스는 클릭을 막지 않게 하고, 젖소 근처만 잡음)
  document.getElementById('desk').addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    if (e.target.closest('.win, .taskbar, .dfolder, .start, .results')) return;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * 0.35) boost = 1;
  });
  const loop = now => {
    const t = (now - t0) / 1000;
    if (!still) {
      boost *= 0.97;
      spin += 0.006 + boost * 0.12;
      cow.rotation.y = -0.5 + spin;
      cow.rotation.z = 0.85 + Math.sin(t * 0.9) * 0.12;
      cow.position.y = 0.15 + Math.sin(t * 1.3) * 0.18;
      tail.rotation.z = -0.35 + Math.sin(t * 4) * 0.25;
      legs.forEach((l, i) => { l.rotation.z = (i < 2 ? -0.35 : 0.35) + Math.sin(t * 3 + i) * 0.12; });
      shadow.scale.x = 1.4 - Math.sin(t * 1.3) * 0.1;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
