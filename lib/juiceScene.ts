import * as THREE from "three";
import gsap from "gsap";
import { JUICES } from "./content";

const GLASS_H = 2.35;
const BASE = 0.2; // thick glass base
const FULL = 1.9; // liquid height when served
const inner = (y: number) => 0.545 + (y / GLASS_H) * 0.085;

/**
 * The light in the cafe: a dim room with a tall paned window, so glass and steel have something real to reflect.
 * Prefiltered once by scripts/cafe-environment.ts and stored as an image, because building it here blocks for too long.
 * The sheet holds the six cube faces across and the roughness levels down.
 */
async function loadLight() {
  const sheet = await new THREE.ImageLoader().loadAsync("/img/cafe-light.webp");
  const size = sheet.width / 6;
  const levels = Math.log2(size) - 2;
  const c = document.createElement("canvas");
  c.width = sheet.width;
  c.height = sheet.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(sheet, 0, 0);
  const half = THREE.DataUtils.toHalfFloat;
  const curve = Uint16Array.from({ length: 256 }, (_, i) => half(9.5 * (i / 255) ** 3));
  const faces = Array.from({ length: 6 }, () => ({ width: size, height: size, mipmaps: [] as { width: number; height: number; data: Uint16Array }[] }));
  for (let lod = 0, top = 0; lod < levels; top += size >> lod++) {
    const n = size >> lod;
    faces.forEach((face, f) => {
      const src = g.getImageData(f * n, top, n, n).data;
      const data = new Uint16Array(src.length);
      for (let i = 0; i < src.length; i += 4) {
        data[i] = curve[src[i]];
        data[i + 1] = curve[src[i + 1]];
        data[i + 2] = curve[src[i + 2]];
        data[i + 3] = 15360; // 1.0
      }
      face.mipmaps.push({ width: n, height: n, data });
    });
    await breathe();
  }
  const t = new THREE.CompressedCubeTexture(faces as never, THREE.RGBAFormat as never, THREE.HalfFloatType);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return Object.assign(t, { isPMREMTexture: true }); // already prefiltered: three uses it as it is
}

/** Hands the main thread back between setup steps, so scrolling and taps stay responsive. */
const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

function softDisc(rgb: string, strength: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const q = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  q.addColorStop(0, `rgba(${rgb},${strength})`);
  q.addColorStop(0.42, `rgba(${rgb},${strength * 0.55})`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

const NOISE = /* glsl */ `
  float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }`;

export async function createJuices(
  canvas: HTMLCanvasElement,
  opts: { section: HTMLElement; still: boolean; onPick: (i: number) => void; onReady: () => void },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const touch = matchMedia("(pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.transmissionResolutionScale = touch ? 0.5 : 0.75;
  const loadDrops = new THREE.TextureLoader().loadAsync("/img/droplets.webp");
  const loadingLight = loadLight();
  await breathe();

  const scene = new THREE.Scene();
  const bg = new THREE.Color(JUICES[3].bg);
  scene.background = bg;
  const light = await loadingLight;
  renderer.initTexture(light);
  light.isRenderTargetTexture = true; // faces were captured from a render target, so keep its orientation
  scene.environment = light;
  scene.environmentIntensity = 0.95;
  const camera = new THREE.PerspectiveCamera(27, 1, 0.5, 40);
  await breathe();

  const sun = new THREE.DirectionalLight(0xfff1dc, 1.6);
  sun.position.set(-4, 5, 3);
  scene.add(sun);

  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  const glassGeo = new THREE.LatheGeometry(
    [
      v(0, 0.015), v(0.46, 0.015), v(0.52, 0), v(0.575, 0.02), v(0.6, 0.07), v(0.606, 0.14), v(0.612, 0.3), v(0.65, 1.3), v(0.688, GLASS_H - 0.03),
      v(0.686, GLASS_H - 0.008), v(0.672, GLASS_H), v(0.654, GLASS_H - 0.006), v(0.648, GLASS_H - 0.03),
      v(inner(1.3) + 0.006, 1.3), v(inner(0.32) + 0.006, 0.32), v(0.53, 0.23), v(0.47, BASE - 0.01), v(0.3, BASE - 0.02), v(0, BASE - 0.02),
    ],
    96,
  );
  const drops = await loadDrops;
  drops.wrapS = THREE.RepeatWrapping;
  drops.repeat.set(2, 1);
  drops.anisotropy = 4;
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.02,
    transmission: 1,
    thickness: 0.16,
    ior: 1.46,
    attenuationColor: new THREE.Color("#dfeee6"),
    attenuationDistance: 3.5,
    normalMap: drops,
    normalScale: new THREE.Vector2(0.42, 0.42),
    envMapIntensity: 1.15,
  });

  // Liquid: y runs 0 (bottom) to 1 (surface); the vertex shader fits it to the tapered wall.
  const pts: THREE.Vector2[] = [v(0, 0), v(0.8, 0), v(0.95, 0.012), v(1, 0.04)];
  for (let k = 1; k <= 14; k++) pts.push(v(1, 0.04 + (k / 14) * 0.955));
  pts.push(v(0.985, 1), v(0.95, 0.992), v(0.8, 0.99), v(0.4, 0.99), v(0, 0.99));
  const liquidGeo = new THREE.LatheGeometry(pts, 72);

  const strawGeo = new THREE.CylinderGeometry(0.043, 0.043, 3.1, 24, 1, true);
  const strawMat = new THREE.MeshStandardMaterial({ color: "#d9d6d0", metalness: 1, roughness: 0.16, side: THREE.DoubleSide });
  const shadowTex = softDisc("58,28,16", 0.62);
  const glowTex = softDisc("255,255,255", 0.9);
  const flat = new THREE.PlaneGeometry(1, 1);

  const table = new THREE.Group();
  scene.add(table);
  const R = 1.62;

  const glasses = JUICES.map((j, i) => {
    const g = new THREE.Group();
    const a = (i / 4) * Math.PI * 2;
    g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    table.add(g);

    const uni = {
      uLevel: { value: opts.still ? 1 : 0 },
      uSlosh: { value: new THREE.Vector2() },
      uDeep: { value: new THREE.Color(j.deep) },
      uBright: { value: new THREE.Color(j.bright) },
      uSeed: { value: i * 11.3 },
      uTime: { value: 0 },
    };
    const lm = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 0.7 });
    lm.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", `#include <common>\nuniform float uLevel; uniform vec2 uSlosh; varying float vT; varying float vRad; varying vec3 vObj;`)
        .replace(
          "#include <begin_vertex>",
          `float lv = max(uLevel, 0.002);
          float yy = ${BASE.toFixed(2)} + position.y * lv * ${FULL.toFixed(2)};
          float rr = 0.545 + (yy / ${GLASS_H.toFixed(2)}) * 0.085;
          vT = position.y; vRad = length(position.xz);
          vec3 transformed = vec3(position.x * rr, yy, position.z * rr);
          transformed.y += dot(uSlosh, transformed.xz) * smoothstep(0.6, 1.0, position.y) * min(1.0, lv * 3.0);
          vObj = transformed;`,
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform vec3 uDeep; uniform vec3 uBright; uniform float uSeed; uniform float uTime; varying float vT; varying float vRad; varying vec3 vObj;${NOISE}`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float cloud = n3(vec3(vObj.xz * 2.2, vObj.y * 1.5 - uTime * 0.05) + uSeed) * 0.6 + n3(vObj * 7.0 + uSeed) * 0.3;
          float pulp = smoothstep(0.66, 0.9, n3(vObj * vec3(34.0, 22.0, 34.0) + uSeed));
          vec3 body = mix(uDeep, uBright, clamp(smoothstep(0.0, 1.0, vT) * 0.75 + cloud * 0.55 - 0.12, 0.0, 1.0));
          body = mix(body, uBright * 1.18, pulp * 0.28);
          float surface = step(vRad, 0.975) * step(0.97, vT);
          float froth = smoothstep(0.952, 0.985, vT);
          float bub = n3(vObj * 46.0 + uSeed) * 0.6 + n3(vObj * 90.0) * 0.4;
          vec3 foam = mix(uBright, vec3(1.0), 0.46 + bub * 0.26);
          float ring = mix(1.0, smoothstep(0.5, 0.98, vRad + (n3(vObj * 6.0 + uSeed) - 0.5) * 0.5), surface);
          body = mix(body, foam, froth * ring * 0.9);
          diffuseColor.rgb = body;`,
        )
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.2;`);
    };
    const liquid = new THREE.Mesh(liquidGeo, lm);
    liquid.frustumCulled = false;

    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.rotation.y = i * 1.3;
    glass.userData.i = i;
    const straw = new THREE.Mesh(strawGeo, strawMat);
    straw.position.set(0.14, 1.74, -0.06);
    straw.rotation.set(0.1, 0, -0.21);

    const sh = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
    sh.rotation.x = -Math.PI / 2;
    sh.scale.setScalar(2.1);
    const glow = new THREE.Mesh(
      flat,
      new THREE.MeshBasicMaterial({ map: glowTex, color: new THREE.Color(j.bright), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    );
    glow.rotation.x = -Math.PI / 2;
    glow.scale.set(2.6, 1.15, 1);

    const pour = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.034, 1, 20, 1),
      new THREE.MeshPhysicalMaterial({ color: j.bright, roughness: 0.15, clearcoat: 1, emissive: j.bright, emissiveIntensity: 0.15 }),
    );
    pour.visible = false;
    g.add(sh, glow, liquid, straw, glass, pour);
    return { g, uni, liquid, glass, sh, glow, pour, p: { top: 5.5, bottom: 5.5 }, filled: opts.still };
  });

  let active = 3;
  const state = { rot: -(active / 4) * Math.PI * 2 };
  let last = state.rot;
  let alive = true;
  let visible = false;
  let started = opts.still;
  const ptr = { x: 0, y: 0, cx: 0, cy: 0 };
  const slosh = { x: 0, y: 0, vx: 0, vy: 0 };

  function size() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render(0);
  }

  function fill(i: number, delay: number) {
    const o = glasses[i];
    if (o.filled) return;
    o.filled = true;
    gsap
      .timeline({ delay })
      .add(() => void (o.pour.visible = true))
      .to(o.p, { bottom: BASE, duration: 0.32, ease: "power2.in" })
      .to(o.uni.uLevel, { value: 1, duration: 1.5, ease: "sine.inOut" }, ">-0.04")
      .to(o.p, { top: BASE, duration: 0.42, ease: "power2.in" }, ">-0.3")
      .add(() => void (o.pour.visible = false));
  }

  function render(t: number) {
    ptr.cx += (ptr.x - ptr.cx) * 0.05;
    ptr.cy += (ptr.y - ptr.cy) * 0.05;
    const prog = opts.still ? 0 : THREE.MathUtils.clamp((opts.section.getBoundingClientRect().top - 72) / innerHeight, -1, 1);
    table.rotation.y = state.rot + ptr.cx * 0.14 + prog * 0.7;
    const vel = table.rotation.y - last;
    last = table.rotation.y;
    // damped spring for the liquid surface
    slosh.vx += -slosh.x * 0.045 - slosh.vx * 0.06 + vel * 0.55;
    slosh.vy += -slosh.y * 0.045 - slosh.vy * 0.06 + Math.abs(vel) * 0.2;
    slosh.x += slosh.vx;
    slosh.y += slosh.vy;

    // Keep the whole round of glasses (about 5.2 wide, 3.6 tall) inside the frame at any aspect.
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(2.05 / tan, 2.75 / (tan * camera.aspect)) + 1;
    camera.position.set(ptr.cx * 0.35, 1.2 + dist * 0.19 - ptr.cy * 0.4 + prog * 0.8, dist);
    camera.lookAt(0, 1.28, 0);

    const c = Math.cos(table.rotation.y);
    const s = Math.sin(table.rotation.y);
    glasses.forEach((o) => {
      o.liquid.visible = o.uni.uLevel.value > 0.004;
      o.uni.uTime.value = t;
      o.uni.uSlosh.value.set(THREE.MathUtils.clamp(slosh.x * c - slosh.y * s, -0.3, 0.3), THREE.MathUtils.clamp(slosh.x * s + slosh.y * c, -0.3, 0.3));
      // shadow and caustic keep their direction in the room while the table turns
      o.sh.position.set(0.16 * c, 0.002, 0.16 * s);
      o.glow.position.set(0.68 * c, 0.004, 0.68 * s);
      o.glow.rotation.z = -table.rotation.y;
      (o.glow.material as THREE.MeshBasicMaterial).opacity = 0.42 * o.uni.uLevel.value;
      if (o.pour.visible) {
        const surf = BASE + o.uni.uLevel.value * FULL * 0.98;
        const b = Math.max(o.p.bottom, Math.min(o.p.top, surf));
        const top = Math.max(o.p.top, b + 0.001);
        o.pour.scale.set(1 + Math.sin(t * 30) * 0.08, top - b, 1 + Math.cos(t * 26) * 0.08);
        o.pour.position.set(-0.22, (top + b) / 2, 0.05);
      }
    });
    renderer.render(scene, camera);
  }

  const tick = (t: number) => {
    if (alive && visible) render(t);
  };
  const ro = new ResizeObserver(size);
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (e.intersectionRatio > 0.45 && !started) {
        started = true;
        fill(active, 0.1);
        [1, 3, 2].forEach((k, n) => fill((active + k) % 4, 0.55 + n * 0.4));
      }
    },
    { threshold: [0, 0.46] },
  );

  const ray = new THREE.Raycaster();
  const hit = (e: MouseEvent) => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.x) / b.width) * 2 - 1, -((e.clientY - b.y) / b.height) * 2 + 1), camera);
    return ray.intersectObjects(glasses.map((o) => o.glass))[0]?.object.userData.i as number | undefined;
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const b = canvas.getBoundingClientRect();
    ptr.x = ((e.clientX - b.x) / b.width) * 2 - 1;
    ptr.y = ((e.clientY - b.y) / b.height) * 2 - 1;
    canvas.style.cursor = hit(e) === undefined ? "" : "pointer";
  };
  const click = (e: MouseEvent) => {
    const i = hit(e);
    if (i !== undefined) opts.onPick(i);
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("click", click);

  // Compile in parallel: once for the screen, once for the pass that the glass refracts.
  const refracted = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const forScreen = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(refracted);
  const forGlass = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  await Promise.all([forScreen, forGlass]);
  refracted.dispose();
  await breathe();

  // Draw everything once while the section is still below the fold, so the pour starts without a stall.
  size();
  await breathe();
  const hidden: THREE.Object3D[] = [];
  scene.traverse((o) => void (o.visible || hidden.push(o)));
  hidden.forEach((o) => (o.visible = true));
  renderer.render(scene, camera);
  hidden.forEach((o) => (o.visible = false));
  render(0);
  opts.onReady();
  ro.observe(canvas);
  io.observe(canvas);
  if (!opts.still) gsap.ticker.add(tick);

  return {
    pick(i: number) {
      if (i === active) return;
      active = i;
      let target = -(i / 4) * Math.PI * 2;
      while (target - state.rot > Math.PI) target -= Math.PI * 2;
      while (target - state.rot < -Math.PI) target += Math.PI * 2;
      const c = new THREE.Color(JUICES[i].bg);
      const sync = () => void (opts.section.style.backgroundColor = `#${bg.getHexString()}`);
      if (opts.still) {
        state.rot = target;
        bg.copy(c);
        sync();
        render(0);
        return;
      }
      gsap.to(state, { rot: target, duration: 1.15, ease: "power3.inOut", overwrite: true });
      gsap.to(bg, { r: c.r, g: c.g, b: c.b, duration: 0.9, ease: "sine.inOut", overwrite: true, onUpdate: sync });
    },
    destroy() {
      alive = false;
      gsap.ticker.remove(tick);
      gsap.killTweensOf([state, bg, ...glasses.flatMap((o) => [o.p, o.uni.uLevel])]);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("click", click);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        ([] as THREE.Material[]).concat(m.material ?? []).forEach((x) => x.dispose());
      });
      [drops, shadowTex, glowTex].forEach((t) => t.dispose());
      light.dispose();
      renderer.dispose();
    },
  };
}
