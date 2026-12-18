/**
 * M0 showcase: "Lo zoo è scappato!" — every animal on a little luna-park stage, playing the shared animations.
 * This becomes the character-select screen later; the board and minigames get their own scenes.
 */
import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ANIM_CLIPS, type AnimClip, type CharacterRig } from '@lunatici/shared/contracts';
import { COLORS, MaterialKit, addOutline, buildCharacter } from '@lunatici/art';
import { CHARACTERS } from './characters';
import { t } from './i18n';

const TUNING = {
  stageRadius: 4.2,
  bulbs: 36,
  paradeRadius: 2.4,
  paradeSpeed: 0.00045, // radians per ms
  rowSpacing: 1.7,
  rowWidth: 7.2,
  returnSpeed: 0.006,
  labelHeight: 1.5,
} as const;

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLDivElement;

// ---- renderer, scene, camera ------------------------------------------------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(COLORS.night);
scene.fog = new THREE.Fog(COLORS.night, 12, 30);

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
camera.position.set(0, 3.2, 8);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.6, 0);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 3.5;
controls.maxDistance = 14;
controls.maxPolarAngle = 1.45;

scene.add(new THREE.HemisphereLight(COLORS.violet, COLORS.night, 2.2));
const key = new THREE.DirectionalLight(COLORS.ticketCream, 2.4);
key.position.set(3, 6, 5);
scene.add(key);
const pinkLight = new THREE.PointLight(COLORS.neonPink, 6, 9);
pinkLight.position.set(-4, 1.6, 2);
const cyanLight = new THREE.PointLight(COLORS.neonCyan, 6, 9);
cyanLight.position.set(4, 1.6, 2);
scene.add(pinkLight, cyanLight);

// ---- stage -------------------------------------------------------------------
const kit = new MaterialKit();
const platform = new THREE.Mesh(new THREE.CylinderGeometry(TUNING.stageRadius, TUNING.stageRadius + 0.2, 0.3, 40), kit.mat(COLORS.dusk));
platform.position.y = -0.15;
addOutline(platform, kit, 0.01);
scene.add(platform);
const rim = new THREE.Mesh(new THREE.TorusGeometry(TUNING.stageRadius, 0.06, 6, 64), kit.mat(COLORS.violet));
rim.rotation.x = Math.PI / 2;
scene.add(rim);

const bulbs: THREE.Mesh[] = [];
for (let i = 0; i < TUNING.bulbs; i++) {
  const a = (i / TUNING.bulbs) * Math.PI * 2;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), kit.flat(i % 2 ? COLORS.neonPink : COLORS.bulbYellow));
  bulb.position.set(Math.sin(a) * (TUNING.stageRadius + 0.08), 0.06, Math.cos(a) * (TUNING.stageRadius + 0.08));
  scene.add(bulb);
  bulbs.push(bulb);
}

// upside-down crescent moon + stars (no fog, they are far away)
const moon = new THREE.Group();
moon.add(new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 16), new THREE.MeshBasicMaterial({ color: COLORS.ticketCream, fog: false })));
const bite = new THREE.Mesh(new THREE.SphereGeometry(2.05, 32, 16), new THREE.MeshBasicMaterial({ color: COLORS.night, fog: false }));
bite.position.set(0.3, -0.95, 0.9);
moon.add(bite);
moon.position.set(-8, 8, -18);
scene.add(moon);

const starPositions: number[] = [];
for (let i = 0; i < 400; i++) {
  const u = Math.random() * Math.PI * 2;
  const v = Math.random() * 0.9 + 0.05;
  starPositions.push(Math.cos(u) * Math.cos(v) * 50, Math.sin(v) * 50, Math.sin(u) * Math.cos(v) * 50);
}
const stars = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3)),
  new THREE.PointsMaterial({ color: COLORS.ticketCream, size: 0.15, fog: false }),
);
scene.add(stars);

// ---- characters ----------------------------------------------------------------
interface Actor {
  rig: CharacterRig;
  label: HTMLDivElement;
  home: THREE.Vector3;
}

let variant = 0;
let parade = false;
let paradeAngle = 0;
let activeLoop: AnimClip = 'idle';
let actors: Actor[] = [];

const labels = document.createElement('div');
labels.className = 'labels';
ui.append(labels);

function homeFor(i: number, n: number): THREE.Vector3 {
  const spacing = Math.min(TUNING.rowSpacing, TUNING.rowWidth / Math.max(1, n));
  const x = (i - (n - 1) / 2) * spacing;
  return new THREE.Vector3(x, 0, 0.6 - 0.05 * x * x);
}

function spawnActors(): void {
  for (const a of actors) {
    a.rig.dispose();
    a.label.remove();
  }
  actors = CHARACTERS.map((def, i) => {
    const rig = buildCharacter(def, { variant });
    const home = homeFor(i, CHARACTERS.length);
    rig.root.position.copy(home);
    rig.play(activeLoop);
    scene.add(rig.root);
    const label = document.createElement('div');
    label.className = 'label';
    label.innerHTML = `${t(def.meta.nameKey)}<small>${t(def.meta.animalKey)} · ${t('zoo.enclosure', {
      n: String(def.meta.enclosure).padStart(2, '0'),
    })}</small>`;
    labels.append(label);
    return { rig, label, home };
  });
}

// ---- UI --------------------------------------------------------------------------
ui.insertAdjacentHTML(
  'beforeend',
  `<div class="title"><h1>${t('game.title')}</h1><p>${t('zoo.heading')}</p><div class="hint">${t('zoo.hint')}</div></div>`,
);
const bar = document.createElement('div');
bar.className = 'bar';
ui.append(bar);
const clipButtons = new Map<AnimClip, HTMLButtonElement>();

function refreshButtons(): void {
  for (const [clip, btn] of clipButtons) btn.classList.toggle('on', clip === activeLoop);
}

for (const clip of ANIM_CLIPS) {
  if (clip === 'land') continue;
  const btn = document.createElement('button');
  btn.textContent = t(`anim.${clip}`);
  btn.addEventListener('click', () => {
    parade = clip === 'walk';
    const loops = clip === 'idle' || clip === 'walk' || clip === 'win' || clip === 'lose' || clip === 'sleep';
    if (loops) activeLoop = clip;
    else if (activeLoop === 'walk') activeLoop = 'idle';
    actors.forEach((a, i) => window.setTimeout(() => a.rig.play(clip), loops ? 0 : i * 90));
    refreshButtons();
  });
  clipButtons.set(clip, btn);
  bar.append(btn);
}
const variantBtn = document.createElement('button');
const updateVariantLabel = (): void => {
  variantBtn.textContent = `${t('zoo.variant')} ${variant + 1}/6`;
};
variantBtn.addEventListener('click', () => {
  variant = (variant + 1) % 6;
  updateVariantLabel();
  spawnActors();
});
updateVariantLabel();
bar.append(variantBtn);
refreshButtons();

// tap an animal -> it jumps
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let downAt = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => (downAt = { x: e.clientX, y: e.clientY }));
canvas.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return; // it was a drag
  ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  for (const a of actors) {
    if (raycaster.intersectObject(a.rig.root, true).length > 0) {
      a.rig.play(Math.random() < 0.25 ? 'signature' : 'jump');
      break;
    }
  }
});

// ---- loop --------------------------------------------------------------------------
function resize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 55 : 40;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
spawnActors();

const tmp = new THREE.Vector3();
let last = performance.now();
renderer.setAnimationLoop((now: number) => {
  const dt = Math.min(now - last, 50);
  last = now;

  if (parade) paradeAngle += dt * TUNING.paradeSpeed;
  actors.forEach((a, i) => {
    const root = a.rig.root;
    if (parade) {
      const th = paradeAngle + (i / actors.length) * Math.PI * 2;
      root.position.set(Math.sin(th) * TUNING.paradeRadius, 0, Math.cos(th) * TUNING.paradeRadius);
      root.rotation.y = Math.atan2(Math.cos(th), -Math.sin(th));
    } else {
      root.position.lerp(a.home, Math.min(1, dt * TUNING.returnSpeed));
      root.rotation.y += (0 - root.rotation.y) * Math.min(1, dt * TUNING.returnSpeed);
      if (a.rig.current === 'idle' && activeLoop !== 'idle') a.rig.play(activeLoop);
    }
    a.rig.update(dt);

    tmp.copy(root.position);
    tmp.y += TUNING.labelHeight;
    tmp.project(camera);
    a.label.style.left = `${((tmp.x + 1) / 2) * window.innerWidth}px`;
    a.label.style.top = `${((1 - tmp.y) / 2) * window.innerHeight - 40}px`;
    a.label.style.display = tmp.z < 1 ? 'block' : 'none';
  });

  bulbs.forEach((b, i) => b.scale.setScalar(0.85 + 0.3 * Math.max(0, Math.sin(now / 260 + i * 0.9))));
  controls.update();
  renderer.render(scene, camera);
});
