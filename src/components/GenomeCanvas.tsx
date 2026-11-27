import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { subscribeGenome, getGenome } from '../lib/genome';
import type { MutationState } from '../lib/mutation';

/* Fixed full-viewport particle organism. Three formations (helix / knot /
   lattice) are chosen per configuration; scroll morphs between the formation
   and a scattered cloud, integrity loss tears particles out of formation,
   and burning explodes the whole genome.
   The organism is content-aware: every frame it reads the live screen
   rectangles of the page's key text blocks (elements marked data-clearzone)
   and feeds them to the point shader, which fades any particle drifting
   behind the words — the genome visibly parts around the content. */

interface Drive {
  integrity: number;
  burning: boolean;
  burned: boolean;
  accent: string;
  chaos: number;
}

const drive: Drive = {
  integrity: 1,
  burning: false,
  burned: false,
  accent: '#f40c3f',
  chaos: 0.5,
};

export function syncGenomeDrive(state: MutationState): void {
  drive.accent = state.theme.accent;
  drive.chaos = state.chaos;
}

const MAX_ZONES = 12;

const VERT = /* glsl */ `
  uniform float uSize;
  uniform float uScale;
  attribute float aPhase;
  varying float vPhase;
  void main() {
    vPhase = aPhase;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * (uScale / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uDim;
  uniform float uPad;
  uniform vec4 uZones[${MAX_ZONES}]; /* x1 y1 x2 y2, gl_FragCoord space */
  uniform int uZoneCount;
  varying float vPhase;
  void main() {
    float r = length(gl_PointCoord - vec2(0.5));
    if (r > 0.5) discard;
    float body = 1.0 - smoothstep(0.1, 0.5, r);
    /* the organism parts around content: fade inside marked text zones */
    float vis = 1.0;
    for (int i = 0; i < ${MAX_ZONES}; i++) {
      if (i >= uZoneCount) break;
      vec4 z = uZones[i];
      vec2 d = max(max(z.xy - gl_FragCoord.xy, 0.0), gl_FragCoord.xy - z.zw);
      float dist = length(d);
      vis *= mix(uDim, 1.0, smoothstep(0.0, uPad, dist));
    }
    float a = uOpacity * body * vis * (0.7 + 0.3 * vPhase);
    gl_FragColor = vec4(uColor, a);
  }
`;

export function GenomeCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !coarse, powerPreference: 'high-performance' });
    } catch {
      mount.style.display = 'none';
      return;
    }

    const N = coarse ? 1400 : 2400;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    cam.position.z = 7.4;
    const group = new THREE.Group();
    scene.add(group);

    const A = new Float32Array(N * 3); // formation positions
    const B = new Float32Array(N * 3); // scatter cloud
    const pos = new Float32Array(N * 3);
    const H = new Float32Array(N); // per-particle phase
    const V = new Float32Array(N * 3); // explosion velocity

    const seed = Math.abs((getGenome().hash ^ 0x9e3779b9) | 0) || 1;
    let a = seed >>> 0;
    const rnd = () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const form: MutationState['formation'] =
      document.documentElement.dataset.formation === 'knot' ? 'knot'
      : document.documentElement.dataset.formation === 'lattice' ? 'lattice'
      : 'helix';

    for (let i = 0; i < N; i++) {
      const j = i * 3;
      H[i] = rnd();
      if (form === 'helix') {
        if (i % 9 === 0) {
          /* rung between the two strands */
          const y = (rnd() * 2 - 1) * 3.1;
          const ang = y * 1.15;
          const t = rnd();
          A[j] = Math.cos(ang) * 1.55 * (1 - 2 * t);
          A[j + 1] = y;
          A[j + 2] = Math.sin(ang) * 1.55 * (1 - 2 * t);
        } else {
          const strand = i % 2;
          const y = ((i / N) * 2 - 1) * 3.2;
          const ang = y * 1.15 + strand * Math.PI;
          const r = 1.55 + (rnd() - 0.5) * 0.08;
          A[j] = Math.cos(ang) * r;
          A[j + 1] = y;
          A[j + 2] = Math.sin(ang) * r;
        }
      } else if (form === 'knot') {
        const t = (i / N) * Math.PI * 2 * 3;
        const p = 2, q = 3;
        const r2 = 2 + Math.cos((q * t) / p) * 0.9;
        A[j] = r2 * Math.cos(t) * 1.15;
        A[j + 1] = Math.sin((q * t) / p) * 1.15;
        A[j + 2] = r2 * Math.sin(t) * 1.15;
      } else {
        /* lattice — jittered grid */
        const side = Math.ceil(Math.cbrt(N));
        const gx = i % side;
        const gy = Math.floor(i / side) % side;
        const gz = Math.floor(i / (side * side));
        const s = 4.4 / side;
        A[j] = (gx - side / 2) * s + (rnd() - 0.5) * 0.12;
        A[j + 1] = (gy - side / 2) * s + (rnd() - 0.5) * 0.12;
        A[j + 2] = (gz - side / 2) * s + (rnd() - 0.5) * 0.12;
      }
      /* scatter cloud on a shell */
      const u = rnd() * 2 - 1;
      const ang2 = rnd() * Math.PI * 2;
      const q2 = Math.sqrt(Math.max(0, 1 - u * u));
      const rr = 3.4 + rnd() * 2.2;
      B[j] = q2 * Math.cos(ang2) * rr;
      B[j + 1] = u * rr;
      B[j + 2] = q2 * Math.sin(ang2) * rr;
      /* explosion velocity: outward from center */
      const inv = 1 / Math.max(0.4, Math.sqrt(A[j] ** 2 + A[j + 1] ** 2 + A[j + 2] ** 2));
      const sp = 2.5 + rnd() * 5;
      V[j] = (A[j] + (rnd() - 0.5)) * inv * sp;
      V[j + 1] = (A[j + 1] + (rnd() - 0.5)) * inv * sp;
      V[j + 2] = (A[j + 2] + (rnd() - 0.5)) * inv * sp;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(H, 1));

    const zoneVectors = Array.from({ length: MAX_ZONES }, () => new THREE.Vector4());
    const uniforms = {
      uSize: { value: coarse ? 0.055 : 0.042 },
      uScale: { value: 450 },
      uColor: { value: new THREE.Color(drive.accent) },
      uOpacity: { value: 0.85 },
      uDim: { value: 0.1 },
      uPad: { value: 56 },
      uZones: { value: zoneVectors },
      uZoneCount: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    group.add(points);

    /* faint wireframe core so the formation reads at rest */
    const coreGeo =
      form === 'helix'
        ? new THREE.CylinderGeometry(0.02, 0.02, 6.4, 4, 1)
        : form === 'knot'
          ? new THREE.TorusKnotGeometry(1.6, 0.05, 120, 6, 2, 3)
          : new THREE.BoxGeometry(4.4, 4.4, 4.4, 3, 3, 3);
    const core = new THREE.LineSegments(
      new THREE.WireframeGeometry(coreGeo),
      new THREE.LineBasicMaterial({ color: new THREE.Color(drive.accent), transparent: true, opacity: 0.12 }),
    );
    group.add(core);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    let camBase = 7.4;
    const resize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      /* portrait screens: pull back so the organism frames the text
         instead of swallowing it */
      camBase = cam.aspect >= 1 ? 7.4 : Math.min(14, 7.4 * Math.pow(1.05 / cam.aspect, 0.6));
      cam.updateProjectionMatrix();
      /* three.js attenuates point size against half the drawing-buffer height */
      uniforms.uScale.value = h * Math.min(window.devicePixelRatio, 2) * 0.5;
      uniforms.uPad.value = 28 * Math.min(window.devicePixelRatio, 2);
    };
    resize();
    window.addEventListener('resize', resize);

    /* ---- content clear-zones: live rects of the page's key text, in
       gl_FragCoord space (physical px, origin bottom-left). Recomputed
       every frame — rect reads are cheap and content scrolls. ---- */
    let zoneEls: Element[] = [];
    const refreshZoneEls = () => {
      zoneEls = Array.from(document.querySelectorAll('[data-clearzone]'));
    };
    refreshZoneEls();
    window.addEventListener('resize', refreshZoneEls);

    const updateZones = () => {
      const pr = Math.min(window.devicePixelRatio, 2);
      const vh = window.innerHeight;
      let n = 0;
      for (const el of zoneEls) {
        if (n >= MAX_ZONES) break;
        const r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80 || r.width < 4 || r.height < 4) continue;
        const pad = 14; // css px of breathing room around the text
        const x1 = (r.left - pad) * pr;
        const y1 = (vh - r.bottom - pad) * pr;
        const x2 = (r.right + pad) * pr;
        const y2 = (vh - r.top + pad) * pr;
        zoneVectors[n++].set(x1, y1, x2, y2);
      }
      uniforms.uZoneCount.value = n;
    };

    let mx = 0, my = 0, sv = 0, raf = 0, running = true;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const unsub = subscribeGenome(() => {
      const g = getGenome();
      drive.integrity = g.integrity;
      drive.burning = g.burning;
      drive.burned = g.burned;
    });

    const renderFrame = (t: number, explode: number) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const sp = Math.min(1, Math.max(0, window.scrollY / max));
      const m = Math.pow(Math.sin(sp * Math.PI), 0.8) * 0.5;
      const decay = 1 - drive.integrity;
      const amp = decay * decay * 7;
      const wob = 0.05 + drive.chaos * 0.04;
      for (let i = 0; i < N; i++) {
        const j = i * 3, h = H[i];
        const wave = Math.sin(t * 0.8 + h * 20) * wob;
        let x = A[j] + (B[j] - A[j]) * m;
        let y = A[j + 1] + (B[j + 1] - A[j + 1]) * m;
        let z = A[j + 2] + (B[j + 2] - A[j + 2]) * m;
        if (explode > 0) {
          x += V[j] * explode;
          y += V[j + 1] * explode;
          z += V[j + 2] * explode;
        } else if (amp > 0.01) {
          const d = amp * h;
          x += (x >= 0 ? 1 : -1) * d + wave;
          y += (y >= 0 ? 1 : -1) * d * 0.7;
          z += (z >= 0 ? 1 : -1) * d;
        } else {
          x += wave; y += Math.cos(t * 0.6 + h * 17) * wob; z += wave * 0.6;
        }
        pos[j] = x; pos[j + 1] = y; pos[j + 2] = z;
      }
      geo.attributes.position.needsUpdate = true;
      group.rotation.y = t * 0.06 + sv * 0.0006 + mx * 0.45;
      group.rotation.x = sp * 1.1 + my * 0.25;
      core.rotation.z = t * 0.1;
      cam.position.z = camBase - Math.sin(sp * Math.PI) * 1.6;
      updateZones();
      const baseOp = coarse ? 0.5 : 0.85;
      uniforms.uOpacity.value = Math.max(0, baseOp * (1 - decay * 0.5) - explode * 0.9);
      (core.material as THREE.LineBasicMaterial).opacity = Math.max(0, 0.12 - decay * 0.1 - explode);
      (core.material as THREE.LineBasicMaterial).color.set(drive.accent);
      uniforms.uColor.value.set(drive.accent);
      renderer.render(scene, cam);
    };

    let t0 = performance.now();

    if (reduced) {
      /* one dignified still frame, no loop */
      renderFrame(0.001, 0);
    } else {
      let explode = 0;
      const frame = (now: number) => {
        if (!running) return;
        raf = requestAnimationFrame(frame);
        const t = (now - t0) / 1000;
        sv += (window.scrollY - sv) * 0.08;
        if (drive.burning || drive.burned) explode = Math.min(2.4, explode + 0.028);
        renderFrame(t, explode);
        if (drive.burned && uniforms.uOpacity.value <= 0.01 && explode >= 2.4) {
          running = false;
          cancelAnimationFrame(raf);
        }
      };
      raf = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      unsub();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      geo.dispose();
      coreGeo.dispose();
      (core.geometry as THREE.BufferGeometry).dispose();
      mat.dispose();
      (core.material as THREE.Material).dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
      void t0;
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
