import {
  AmbientLight,
  Camera,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SpotLight,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';
import { GlyphMesh } from './glyphMesh';
import { clamp, smooth } from './corpus';

const RISE = 1100;
const NEAR = 10;
const SOFT = 18; // blur of the shadows, in pixels

// The letters flattened onto the wall by the lamp: an exact shadow, without a shadow map.
const castMaterial = () =>
  new ShaderMaterial({
    side: DoubleSide,
    depthTest: false,
    uniforms: { lamp: { value: new Vector3() }, wall: { value: 0 } },
    vertexShader: `
      uniform vec3 lamp;
      uniform float wall;
      void main() {
        vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
        p = lamp + (p - lamp) * ((lamp.z - wall) / (lamp.z - p.z));
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }',
  });

// Draws that shadow, blurred, over the sky.
const wallMaterial = (texture) =>
  new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { map: { value: texture }, soft: { value: new Vector2() } },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D map;
      uniform vec2 soft;
      varying vec2 at;
      void main() {
        float s = texture2D(map, at).r * 2.0;
        for (int i = 0; i < 8; i++) {
          float a = float(i) * 0.7853982;
          vec2 d = vec2(cos(a), sin(a)) * soft;
          s += texture2D(map, at + d).r + texture2D(map, at + d * 0.5).r * 1.5;
        }
        float a = 0.26 * s / 22.0;
        gl_FragColor = vec4(vec3(0.024, 0.133, 0.361) * a, a); // premultiplied, drawn first
      }`,
  });

// Turns the flat letters of the name into solids standing out of the sky. The pointer is the
// lamp: it lights the letters and throws their shadows. One unit is one CSS pixel, and the
// front faces stay exactly where the flat letters were.
export const createLetters3d = ({ canvas, stage, letters, weights, layout, onReady, onLost }) => {
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);

  const scene = new Scene();
  const camera = new Camera();
  const white = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: DoubleSide });
  // Front faces are white and edges sky blue. The mesh carries its own outward normals, so they
  // are never flipped on the tiny folds of the bevel.
  white.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n\tnormal = normalize( vNormal );')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = mix( vec3( 0.36, 0.57, 0.95 ), vec3( 1.0 ), clamp( normalize( vNormal ).z, 0.0, 1.0 ) );');
  };
  const silhouette = new WebGLRenderTarget(4, 4, { depthBuffer: false });
  const cast = castMaterial();
  const shade = wallMaterial(silhouette.texture);
  const wall = new Mesh(new PlaneGeometry(2, 2), shade);
  wall.frustumCulled = false;
  wall.renderOrder = -1;
  // Faces turned to the reader stay pure white, whatever the lamp does; only the edges take the sky.
  scene.add(wall, new AmbientLight(0xffffff, Math.PI));

  const lamp = new SpotLight(0xffffff, 0.9, 0, 1.12, 0.6, 0);
  scene.add(lamp, lamp.target);

  const glyphs = letters.map((el) => {
    const glyph = new GlyphMesh(el.textContent);
    const mesh = new Mesh(glyph.geometry, white);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { glyph, mesh, key: '' };
  });

  let width = 0;
  let height = 0;
  let size = 0;
  let baseline = 0;
  let center = 0;
  let spacing = 0;
  let frame = 0;
  let start = 0;
  let last = 0;
  let progress = 0;
  let pointer = null;
  let movedAt = -1e9;
  let dirty = true;
  const eye = { x: 0, y: 0 };
  const light = { x: 0, y: 0 };

  const resize = () => {
    const box = stage.getBoundingClientRect();
    width = box.width;
    height = box.height;
    ({ size, baseline, center, spacing } = layout());
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 2));
    renderer.setSize(width, height, false);
    silhouette.setSize(Math.ceil(width / 3), Math.ceil(height / 3));
    shade.uniforms.soft.value.set(SOFT / width, SOFT / height);
    glyphs.forEach((g) => (g.key = ''));
    dirty = true;
    wake();
  };

  const place = (now) => {
    const grow = 1 - (1 - clamp((now - start) / RISE)) ** 3;
    const depth = Math.max(0.5, size * 0.09 * grow * (1 - smooth(0, 0.09, progress)));
    const scale = size / 1000;
    const widths = glyphs.map((g, i) => g.glyph.advance(weights[i]) * scale + spacing);
    let x = center - widths.reduce((a, b) => a + b, 0) / 2;
    for (const [i, g] of glyphs.entries()) {
      const weight = Math.round(weights[i] / 2) * 2;
      const key = `${weight}/${depth.toFixed(1)}`;
      g.mesh.position.set(x - width / 2, height / 2 - baseline, 0);
      x += widths[i];
      if (key !== g.key) {
        g.glyph.build(weight, scale, depth);
        g.key = key;
      }
    }
    cast.uniforms.wall.value = -depth;
    return grow < 1;
  };

  // Off-axis projection: the eye moves, the plane z = 0 does not.
  const aim = () => {
    const far = Math.max(width, height) * 1.5;
    const x = eye.x * width * 0.26;
    const y = eye.y * height * 0.2;
    const k = NEAR / far;
    camera.position.set(x, y, far);
    camera.updateMatrixWorld();
    camera.projectionMatrix.makePerspective((-width / 2 - x) * k, (width / 2 - x) * k, (height / 2 - y) * k, (-height / 2 - y) * k, NEAR, far * 2);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const reach = Math.max(width * 0.6, size * 1.6);
    lamp.position.set((light.x * width) / 2, (light.y * height) / 2, reach);
    lamp.target.position.set(light.x * width * 0.2, height * 0.12, 0);
    cast.uniforms.lamp.value.copy(lamp.position);
  };

  const render = () => {
    wall.visible = false;
    scene.overrideMaterial = cast;
    renderer.setRenderTarget(silhouette);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    scene.overrideMaterial = null;
    wall.visible = true;
    renderer.render(scene, camera);
  };

  const tick = (now) => {
    frame = 0;
    if (progress > 0.14 || document.hidden) return;
    // Thirty frames a second are enough for the slow drift on phones.
    if (touch && now - last < 30) {
      wake();
      return;
    }
    const dt = Math.min(100, now - last);
    last = now;
    start ||= now;
    // Without a pointer the lamp drifts by itself, like the sun crossing the sky.
    const idle = !pointer || now - movedAt > 2600;
    const t = (now - start) / 1000;
    const goal = idle ? { x: Math.sin(t * 0.42 - 0.9) * 0.78, y: 0.62 + Math.cos(t * 0.31) * 0.3 } : pointer;
    const ease = 1 - Math.exp(-dt / (idle ? 900 : 140));
    light.x += (goal.x - light.x) * ease;
    light.y += (goal.y - light.y) * ease;
    eye.x += (-goal.x - eye.x) * ease * 0.6;
    eye.y += ((idle ? -0.2 : -goal.y) - eye.y) * ease * 0.6;
    place(now);
    aim();
    canvas.style.opacity = 1 - smooth(0.05, 0.13, progress);
    render();
    if (dirty) {
      dirty = false;
      onReady?.();
    }
    wake();
  };
  function wake() {
    if (!frame && progress <= 0.14 && !document.hidden) frame = requestAnimationFrame(tick);
  }

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    pointer = { x: clamp(((e.clientX - box.left) / width) * 2 - 1, -1, 1), y: clamp(1 - ((e.clientY - box.top) / height) * 2, -1, 1) };
    movedAt = performance.now();
    wake();
  };
  const onLoss = (e) => {
    e.preventDefault();
    onLost?.();
  };

  resize();
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', wake);
  canvas.addEventListener('webglcontextlost', onLoss);

  return {
    resize,
    setProgress(p) {
      progress = p;
      if (p > 0.14) canvas.style.opacity = 0;
      wake();
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', wake);
      canvas.removeEventListener('webglcontextlost', onLoss);
      glyphs.forEach((g) => g.glyph.geometry.dispose());
      wall.geometry.dispose();
      white.dispose();
      shade.dispose();
      cast.dispose();
      silhouette.dispose();
      lamp.dispose();
      renderer.dispose();
    },
  };
};
