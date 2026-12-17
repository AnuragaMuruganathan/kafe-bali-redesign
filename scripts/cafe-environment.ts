// Source of public/img/cafe-light.webp, the reflections on the juice glasses and straws.
// To change the light: edit the room, call `encode(renderer, cafeEnvironment(renderer))` in a browser,
// and save the returned RGB rows as a lossless WebP. `loadLight` in lib/juiceScene.ts reads it back.
import * as THREE from "three";

export function cafeEnvironment(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const add = (c: string, k: number, p: [number, number, number], d: [number, number, number]) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...p);
    m.scale.set(...d);
    s.add(m);
  };
  add("#8d8178", 0.75, [0, 0, 0], [20, 14, 20]);
  add("#e9ddcf", 0.9, [0, -6.8, 0], [19, 0.2, 19]);
  for (const z of [-2.2, 0.1, 2.4]) for (const y of [0.2, 3.1]) add("#eef4ff", 9, [-9.5, y, z], [0.2, 2.6, 2]);
  add("#ffffff", 5, [0, 6.6, 2], [7, 0.2, 4]);
  add("#ffc98a", 7, [9.4, 2.4, 1], [0.2, 5, 1.1]);
  add("#fff5e8", 3, [3, 3, 9.6], [3, 5, 0.2]);
  add("#2c1512", 1, [4, -1, -9.6], [9, 8, 0.2]);
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.015);
  pm.dispose();
  box.dispose();
  return rt;
}

/**
 * Reads every face (across) and mip level (down) of the prefiltered cube into one RGB sheet. Light is stored on a
 * cube root curve up to 9.5, which keeps the dark room smooth and the windows bright in 8 bits.
 */
export function encode(renderer: THREE.WebGLRenderer, rt: THREE.WebGLRenderTarget) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const tex = (renderer.properties.get(rt.texture) as { __webglTexture: WebGLTexture }).__webglTexture;
  const size = rt.width;
  const levels = Math.log2(size) - 2;
  const w = size * 6;
  const h = size * 2 - (size >> (levels - 1));
  const rgb = new Uint8Array(w * h * 3);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  for (let lod = 0, top = 0; lod < levels; top += size >> lod++)
    for (let face = 0; face < 6; face++) {
      const n = size >> lod;
      const px = new Float32Array(n * n * 4);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + face, tex, lod);
      gl.readPixels(0, 0, n, n, gl.RGBA, gl.FLOAT, px);
      for (let k = 0; k < n * n; k++) {
        const o = ((top + Math.floor(k / n)) * w + face * n + (k % n)) * 3;
        for (let c = 0; c < 3; c++) rgb[o + c] = Math.round(255 * Math.cbrt(Math.min(1, Math.max(0, px[k * 4 + c]) / 9.5)));
      }
    }
  gl.deleteFramebuffer(fb);
  renderer.resetState();
  return { w, h, rgb };
}
