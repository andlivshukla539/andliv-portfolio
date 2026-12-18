import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { subscribeGenome, getGenome } from '../lib/genome';
import { drive } from '../lib/genomeDrive';

/* Fixed full-viewport Three.js canvas behind the page.
   The scene is a wide field of about 2,000 accent dots that form a calm 3D
   wave. The wave rolls slowly, the pointer makes a ripple, scroll lifts it
   into a peak, it shivers when integrity drops, and the burn blows the dots
   apart. */

const NX = 64;
const NZ = 36;
const SPAN_X = 4.7;
const SPAN_Z = 3.1;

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    cam.position.set(0, 0.4, 13);
    cam.lookAt(0, 0.1, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 10, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.9);
    rim.position.set(-6, 3, -6);
    scene.add(rim);

    const wave = new THREE.Group();
    scene.add(wave);

    const count = NX * NZ;
    const geo = new THREE.SphereGeometry(0.034, 8, 6);
    const mat = new THREE.MeshStandardMaterial({
      color: drive.accent,
      roughness: 0.38,
      metalness: 0.05,
      transparent: true,
    });
    const dots = new THREE.InstancedMesh(geo, mat, count);
    dots.frustumCulled = false;
    wave.add(dots);

    /* deterministic per-visit jitter and burn directions */
    const seed = Math.abs((getGenome().hash ^ 0x9e3779b9) | 0) || 1;
    let a = seed >>> 0;
    const rnd = () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const xs = new Float32Array(count);
    const zs = new Float32Array(count);
    const jx = new Float32Array(count);
    const jy = new Float32Array(count);
    const jz = new Float32Array(count);
    const vx = new Float32Array(count);
    const vy = new Float32Array(count);
    const vz = new Float32Array(count);
    let i = 0;
    for (let ix = 0; ix < NX; ix++) {
      for (let iz = 0; iz < NZ; iz++, i++) {
        const x = (ix - (NX - 1) / 2) * (SPAN_X / (NX - 1));
        const z = (iz - (NZ - 1) / 2) * (SPAN_Z / (NZ - 1));
        xs[i] = x;
        zs[i] = z;
        jx[i] = (rnd() - 0.5) * 0.9;
        jy[i] = (rnd() - 0.5) * 0.9;
        jz[i] = (rnd() - 0.5) * 0.9;
        const len = Math.hypot(x, z) || 1;
        const speed = 0.8 + rnd() * 2.2;
        vx[i] = (x / len) * speed + (rnd() - 0.5) * 0.6;
        vy[i] = 0.8 + rnd() * 2.4;
        vz[i] = (z / len) * speed + (rnd() - 0.5) * 0.6;
      }
    }

    let wide = true;
    const resize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      const aspect = w / h;
      cam.aspect = aspect;
      /* pull the camera back on tall screens so the wave fits */
      cam.position.set(0, 0.4, aspect < 1 ? 15.5 : 13);
      cam.lookAt(0, 0.1, 0);
      cam.updateProjectionMatrix();
      wide = aspect >= 1.15;
    };
    resize();
    window.addEventListener('resize', resize);

    let mx = 0;
    let my = 0;
    /* ripple point in the wave's flat local space */
    const ripple = { x: 0, z: 0, amp: 0 };
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      wave.updateMatrixWorld();
      if (ray.ray.intersectPlane(plane, hit)) {
        const local = wave.worldToLocal(hit.clone());
        ripple.x = Math.max(-SPAN_X / 2, Math.min(SPAN_X / 2, local.x));
        ripple.z = Math.max(-SPAN_Z / 2, Math.min(SPAN_Z / 2, local.z));
        ripple.amp = 0.55;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const unsub = subscribeGenome(() => {
      const g = getGenome();
      drive.integrity = g.integrity;
      drive.burning = g.burning;
      drive.burned = g.burned;
    });

    const dummy = new THREE.Object3D();
    let accentKey = '';
    const accentColor = new THREE.Color();
    const renderScene = (t: number, explode: number, dt: number) => {
      const decay = 1 - drive.integrity;
      const amp = decay * decay * 0.55;
      const fade = Math.max(0, 1 - explode * 0.95);

      /* the wave sits in the right half on wide screens, above the hero on phones */
      wave.position.set(wide ? 4.0 : 0.05, wide ? 0.05 : 2.95, 0);
      wave.scale.setScalar(wide ? 0.96 : 0.48);
      wave.rotation.x = (wide ? 0.72 : 1.05) + my * 0.18;
      wave.rotation.y = -0.12 + mx * 0.35 + Math.sin(t * 0.25) * 0.08;
      wave.rotation.z = mx * 0.06 + Math.sin(t * 0.55) * 0.035;

      /* scroll through the hero lifts the wave into one peak */
      const heroP = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)));
      const peak = 0.18 + Math.sin(heroP * Math.PI) * 1.25;

      ripple.amp = Math.max(0, ripple.amp - dt * 0.9);
      /* follow the live CSS accent, so the dots brighten in the dark theme */
      const night = document.documentElement.dataset.corrupt === 'night';
      const key = `${drive.accent}|${night}`;
      if (key !== accentKey) {
        accentKey = key;
        accentColor.set(
          getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || drive.accent,
        );
      }
      mat.color.copy(accentColor);
      /* self-light on the dark ground so every accent stays bright */
      mat.emissive.copy(accentColor);
      mat.emissiveIntensity = night ? 0.35 : 0;
      mat.opacity = fade;
      dots.visible = fade > 0.01;

      for (let k = 0; k < count; k++) {
        const x = xs[k];
        const z = zs[k];
        let y =
          Math.sin(x * 0.95 + t * 1.3) * 0.34 +
          Math.sin(z * 1.5 - x * 0.55 + t * 1.05) * 0.18 +
          Math.sin((x + z) * 1.9 + t * 1.7) * 0.08 +
          Math.exp(-(x * x * 0.55 + z * z * 1.1)) * peak;
        if (ripple.amp > 0.01) {
          const dx = x - ripple.x;
          const dz = z - ripple.z;
          y +=
            Math.exp(-(dx * dx + dz * dz) * 1.4) *
            ripple.amp *
            Math.sin(t * 6 - Math.sqrt(dx * dx + dz * dz) * 4);
        }
        const pulse = 1 + 0.16 * Math.sin(t * 1.6 + x * 0.9 + z * 0.7);
        dummy.position.set(
          x + jx[k] * amp + vx[k] * explode,
          y + jy[k] * amp + vy[k] * explode,
          z + jz[k] * amp + vz[k] * explode,
        );
        dummy.scale.setScalar(pulse * (1 + explode * 0.4));
        dummy.updateMatrix();
        dots.setMatrixAt(k, dummy.matrix);
      }
      dots.instanceMatrix.needsUpdate = true;

      mount.style.opacity = String(
        wide ? Math.max(0.4, 1 - heroP * 1.6) : Math.max(0.35, 0.65 - heroP * 1.2),
      );
      renderer.render(scene, cam);
    };

    const t0 = performance.now();

    if (reduced) {
      /* one still frame, no loop */
      renderScene(0.6, 0, 0);
    } else {
      let explode = 0;
      let last = t0;
      let running = true;
      let raf = 0;
      const frame = (now: number) => {
        if (!running) return;
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = (now - t0) / 1000;
        if (drive.burning || drive.burned) explode = Math.min(2.4, explode + 0.028);
        renderScene(t, explode, dt);
        if (drive.burned && explode >= 2.4) {
          running = false;
          cancelAnimationFrame(raf);
        }
      };
      raf = requestAnimationFrame(frame);
      return () => {
        running = false;
        cancelAnimationFrame(raf);
        unsub();
        dispose();
      };
    }

    function dispose() {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      const host = mountRef.current;
      if (host && renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    }

    return () => {
      unsub();
      dispose();
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
