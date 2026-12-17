import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import gsap from "gsap";
import { GLYPHS } from "@/components/Letter";
import { HERO_PHOTOS } from "./photos";

const RED = "#b41727";
const DEPTH = 22;

/** The logo tile, redrawn at texture resolution: white glyph on KAFE red. */
function letterTexture(i: number, aspect: number) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = Math.round(512 / aspect);
  const g = c.getContext("2d")!;
  g.fillStyle = RED;
  g.fillRect(0, 0, c.width, c.height);
  const s = (Math.min(c.width, c.height) / 400) * 1.05;
  g.translate(c.width / 2 - 200 * s, c.height / 2 - 200 * s);
  g.scale(s, s);
  g.strokeStyle = "#fff";
  g.lineWidth = 26;
  g.lineCap = g.lineJoin = "round";
  GLYPHS[i].forEach((d) => g.stroke(new Path2D(d)));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

type Tile = {
  g: THREE.Group;
  mesh: THREE.Mesh;
  front: THREE.MeshPhysicalMaterial;
  back: THREE.MeshPhysicalMaterial;
  turns: number;
  spin: { y: number };
  rect: DOMRect;
  hover: number;
  tx: number;
  ty: number;
};

export function createHero(
  canvas: HTMLCanvasElement,
  grid: HTMLElement,
  opts: { startOnPhoto: boolean; onPhoto: (n: number) => void; onReady: () => void },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(17, 1, 10, 12000);

  scene.add(new THREE.AmbientLight(0xffffff, 1.25));
  const key = new THREE.DirectionalLight(0xfff6ea, 2.15);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 1024);
  key.shadow.radius = 7;
  key.shadow.normalBias = 1.5;
  scene.add(key, key.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.3 }));
  floor.position.z = -46;
  floor.receiveShadow = true;
  scene.add(floor);

  const edge = new THREE.MeshStandardMaterial({ color: "#f4efea", roughness: 0.42 });
  const tiles: Tile[] = Array.from({ length: 4 }, () => {
    const front = new THREE.MeshPhysicalMaterial({ roughness: 0.42, specularIntensity: 0.35 });
    const back = new THREE.MeshPhysicalMaterial({ roughness: 0.42, specularIntensity: 0.35 });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), [edge, edge, edge, edge, front, back]);
    mesh.castShadow = true;
    const g = new THREE.Group();
    g.add(mesh);
    scene.add(g);
    return { g, mesh, front, back, turns: 0, spin: { y: 0 }, rect: new DOMRect(), hover: 0, tx: 0, ty: 0 };
  });

  const loader = new THREE.TextureLoader();
  const cache = new Map<number, Promise<THREE.Texture>>();
  const photo = (n: number) => {
    if (!cache.has(n))
      cache.set(
        n,
        loader.loadAsync(`/img/${HERO_PHOTOS[n].src}.webp`).then((t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 8;
          return t;
        }),
      );
    return cache.get(n)!;
  };

  let band = { w: 1, h: 1 };
  let current = -1; // -1: logo letters
  let alive = true;
  let visible = true;
  let dirty = true;
  let letters: THREE.Texture[] = [];

  /** Crop of photo `n` that belongs to one tile, so the picture runs on across the gaps. */
  function crop(base: THREE.Texture, n: number, t: Tile) {
    const im = base.image as HTMLImageElement;
    const p = HERO_PHOTOS[n];
    const ba = band.w / band.h;
    const tall = ba < 1.4;
    const keep = tall ? 1 - p.tall.trim : 1; // share of the photo height in use, from the bottom up
    const ia = im.width / (im.height * keep);
    const sx = ba > ia ? 1 : ba / ia;
    const sy = keep * (ba > ia ? ia / ba : 1);
    const ox = (1 - sx) * (tall ? p.tall.x : p.x);
    const oy = (keep - sy) * (1 - p.y);
    const tex = base.clone();
    tex.repeat.set((sx * t.rect.width) / band.w, (sy * t.rect.height) / band.h);
    tex.offset.set(ox + (sx * t.rect.x) / band.w, oy + sy * (1 - (t.rect.y + t.rect.height) / band.h));
    tex.needsUpdate = true;
    return tex;
  }

  function paint(t: Tile, i: number, side: "front" | "back", n: number, base?: THREE.Texture) {
    const m = t[side];
    if (m.map && !letters.includes(m.map)) m.map.dispose();
    const had = !!m.map;
    m.map = n < 0 ? letters[i] : crop(base!, n, t);
    if (!had) m.needsUpdate = true;
  }

  async function layout() {
    const base = current >= 0 ? await photo(current) : undefined;
    const cb = canvas.getBoundingClientRect();
    const gb = grid.getBoundingClientRect();
    if (!alive || !cb.width) return;
    band = { w: gb.width, h: gb.height };
    renderer.setSize(cb.width, cb.height, false);
    camera.aspect = cb.width / cb.height;
    const dist = cb.height / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.z = dist + DEPTH / 2;
    camera.far = dist * 2 + 500;
    camera.updateProjectionMatrix();
    floor.scale.set(cb.width * 1.4, cb.height * 1.4, 1);
    key.position.set(-cb.width * 0.22, cb.height * 0.75, 1100);
    const sc = key.shadow.camera;
    sc.left = -cb.width * 0.62;
    sc.right = cb.width * 0.62;
    sc.top = cb.height;
    sc.bottom = -cb.height;
    sc.near = 200;
    sc.far = 2600;
    sc.updateProjectionMatrix();

    const old = letters;
    letters = [];
    [...grid.children].forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const t = tiles[i];
      t.rect = new DOMRect(r.x - gb.x, r.y - gb.y, r.width, r.height);
      t.g.position.set(r.x + r.width / 2 - (cb.x + cb.width / 2), -(r.y + r.height / 2 - (cb.y + cb.height / 2)), 0);
      t.mesh.geometry.dispose();
      t.mesh.geometry = new RoundedBoxGeometry(r.width, r.height, DEPTH, 3, 5);
      letters[i] = letterTexture(i, r.width / r.height);
      paint(t, i, t.turns % 2 ? "back" : "front", current, base);
    });
    old.forEach((l) => l.dispose());
    dirty = true;
  }

  async function turn(from = 0) {
    const next = (current + 1) % HERO_PHOTOS.length;
    const base = await photo(next);
    if (!alive) return;
    current = next;
    tiles.forEach((t, i) => {
      t.turns += 1;
      paint(t, i, t.turns % 2 ? "back" : "front", next, base);
      const delay = Math.abs(i - from) * 0.11;
      gsap.to(t.spin, {
        y: t.turns * Math.PI,
        duration: 1.15,
        delay,
        ease: "power3.inOut",
        overwrite: true,
        onUpdate: () => {
          dirty = true;
        },
      });
      // step back while turning, so a tile never swings over the headline or its neighbours
      gsap.to(t.g.position, { z: -t.rect.width * 0.5, duration: 0.5, delay, ease: "power2.out", overwrite: true });
      gsap.to(t.g.position, { z: 0, duration: 0.6, delay: delay + 0.55, ease: "power2.inOut" });
    });
    opts.onPhoto(next);
    photo((next + 1) % HERO_PHOTOS.length);
  }

  const ptr = { i: -1, x: 0, y: 0 };
  let scroll = 0;
  function frame() {
    if (!visible) return;
    tiles.forEach((t, i) => {
      const on = ptr.i === i ? 1 : 0;
      const dh = (on - t.hover) * 0.12;
      const dx = ((on ? ptr.y * 0.14 : 0) - t.tx) * 0.12;
      const dy = ((on ? ptr.x * 0.18 : 0) - t.ty) * 0.12;
      t.hover += dh;
      t.tx += dx;
      t.ty += dy;
      if (Math.abs(dh) + Math.abs(dx) + Math.abs(dy) > 0.0003) dirty = true;
      t.mesh.position.z = t.hover * 26;
      t.mesh.rotation.set(t.tx - scroll * 0.5, t.spin.y + t.ty + scroll * (i - 1.5) * 0.34, 0);
    });
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(() => layout());
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    dirty = true;
  });

  (async () => {
    await photo(0);
    if (!alive) return;
    if (opts.startOnPhoto) current = 0;
    await layout();
    if (!alive) return;
    // both faces carry a texture from the start, so the first turn reuses the compiled shader
    tiles.forEach((t, i) => {
      for (const m of [t.front, t.back]) m.map ??= letters[i];
    });
    await renderer.compileAsync(scene, camera);
    if (!alive) return;
    frame();
    opts.onReady();
    ro.observe(canvas);
    io.observe(canvas);
    gsap.ticker.add(frame);
    if (!opts.startOnPhoto) gsap.delayedCall(0.55, () => alive && turn(0));
  })();

  return {
    turn,
    point(i: number, x: number, y: number) {
      ptr.i = i;
      ptr.x = x;
      ptr.y = y;
    },
    scroll(p: number) {
      if (p !== scroll) {
        scroll = p;
        dirty = true;
      }
    },
    destroy() {
      alive = false;
      ro.disconnect();
      io.disconnect();
      gsap.ticker.remove(frame);
      tiles.forEach((t) => {
        gsap.killTweensOf([t.spin, t.g.position]);
        t.mesh.geometry.dispose();
        t.front.map?.dispose();
        t.back.map?.dispose();
        t.front.dispose();
        t.back.dispose();
      });
      letters.forEach((l) => l.dispose());
      cache.forEach((p) => p.then((t) => t.dispose(), () => {}));
      edge.dispose();
      renderer.dispose();
    },
  };
}
