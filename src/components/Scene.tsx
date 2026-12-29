"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { scrollState, worldPalette } from "@/lib/state";
import {
  fragmentShader,
  nebulaFragment,
  nebulaVertex,
  vertexShader,
  warpFragment,
  warpVertex,
} from "./shaders";

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

/** Shared per-frame values, so the three layers stay in sync without React state. */
const frame = {
  morph: 0,
  travel: 0,
  speed: 0,
  boost: 0,
  colors: [new THREE.Color(), new THREE.Color(), new THREE.Color()],
};

function buildBrain(count: number) {
  const cortex = new Float32Array(count * 3);
  const net = new Float32Array(count * 3);
  const helix = new Float32Array(count * 3);
  const wave = new Float32Array(count * 3);
  const rand = new Float32Array(count);

  const golden = Math.PI * (3 - Math.sqrt(5));
  const layers = [4, 7, 10, 7, 4];
  const nodes = layers.map((n, li) => {
    const x = -3.4 + li * (6.8 / (layers.length - 1));
    return Array.from({ length: n }, (_, i) => [x, (i - (n - 1) / 2) * 0.6, (Math.random() - 0.5) * 0.8]);
  });
  const side = Math.ceil(Math.sqrt(count));

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    rand[i] = Math.random();

    // 1 · cortex: folded fibonacci sphere
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = 2.25 * (1 + 0.07 * Math.sin(th * 5 + y * 9) * Math.cos(y * 14));
    cortex[i3] = Math.cos(th) * r * R;
    cortex[i3 + 1] = y * R;
    cortex[i3 + 2] = Math.sin(th) * r * R;

    // 2 · neural network: neurons + synapses
    if (Math.random() < 0.35) {
      const n = pick(pick(nodes));
      net[i3] = n[0] + gauss() * 0.09;
      net[i3 + 1] = n[1] + gauss() * 0.09;
      net[i3 + 2] = n[2] + gauss() * 0.09;
    } else {
      const li = Math.floor(Math.random() * (nodes.length - 1));
      const a = pick(nodes[li]);
      const b = pick(nodes[li + 1]);
      const t = Math.random();
      net[i3] = a[0] + (b[0] - a[0]) * t + gauss() * 0.012;
      net[i3 + 1] = a[1] + (b[1] - a[1]) * t + gauss() * 0.012;
      net[i3 + 2] = a[2] + (b[2] - a[2]) * t + gauss() * 0.012;
    }

    // 3 · double helix with base-pair rungs
    const turns = Math.PI * 7;
    if (i % 4 === 3) {
      const tq = Math.round(Math.random() * 44) / 44;
      const k = Math.random();
      const ang = tq * turns;
      helix[i3] = (tq - 0.5) * 9;
      helix[i3 + 1] = Math.cos(ang) * (1 - 2 * k) * 1.15;
      helix[i3 + 2] = Math.sin(ang) * (1 - 2 * k) * 1.15;
    } else {
      const t = Math.random();
      const ang = t * turns + (i % 2 ? Math.PI : 0);
      helix[i3] = (t - 0.5) * 9 + gauss() * 0.03;
      helix[i3 + 1] = Math.cos(ang) * 1.15 + gauss() * 0.05;
      helix[i3 + 2] = Math.sin(ang) * 1.15 + gauss() * 0.05;
    }

    // 4 · data manifold: tilted wave grid
    const gx = (i % side) / (side - 1);
    const gz = Math.floor(i / side) / (side - 1);
    const wx = (gx - 0.5) * 12;
    const wz = (gz - 0.5) * 7;
    const h = Math.sin(wx * 0.9) * 0.45 + Math.cos(wz * 1.3 + wx * 0.4) * 0.35;
    wave[i3] = wx;
    wave[i3 + 1] = h * 0.9 - wz * 0.42 - 0.4;
    wave[i3 + 2] = wz * 0.8;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(cortex, 3));
  geo.setAttribute("aNet", new THREE.BufferAttribute(net, 3));
  geo.setAttribute("aHelix", new THREE.BufferAttribute(helix, 3));
  geo.setAttribute("aWave", new THREE.BufferAttribute(wave, 3));
  geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
  return geo;
}

/** Drives the shared clock: scroll speed, warp bursts, palette and camera flight. */
function Director() {
  const { camera, size } = useThree();
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    frame.morph += (scrollState.morph - frame.morph) * Math.min(1, dt * 2.5);

    // a warp burst (loader exit, layer gates) decays smoothly
    if (scrollState.boost > frame.boost) frame.boost = scrollState.boost;
    scrollState.boost = Math.max(0, scrollState.boost - dt * 0.9);
    frame.boost += (scrollState.boost - frame.boost) * Math.min(1, dt * 4);

    const scrollSpeed = Math.min(40, Math.abs(scrollState.velocity));
    const target = 0.9 + scrollSpeed * 0.9 + frame.boost * 60;
    frame.speed += (target - frame.speed) * Math.min(1, dt * 3);
    frame.travel += frame.speed * dt;

    const pal = worldPalette(frame.morph);
    pal.forEach((c, i) => frame.colors[i].setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace));

    // camera: dolly through the shape during each transition, punch the FOV on warp
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const baseZ = aspect < 1 ? 7 + (1 - aspect) * 10 : 7;
    const through = Math.sin((frame.morph % 1) * Math.PI);
    const targetZ = baseZ - through * 1.6;
    cam.position.z += (targetZ - cam.position.z) * Math.min(1, dt * 3);
    const fov = 50 + frame.boost * 22 + through * 4;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov += (fov - cam.fov) * Math.min(1, dt * 5);
      cam.updateProjectionMatrix();
    }
  }, -1);
  return null;
}

function Nebula() {
  const { size } = useThree();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: nebulaVertex,
        fragmentShader: nebulaFragment,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uTravel: { value: 0 },
          uBoost: { value: 0 },
          uRes: { value: new THREE.Vector2(1, 1) },
          uA: { value: new THREE.Color() },
          uB: { value: new THREE.Color() },
          uC: { value: new THREE.Color() },
        },
      }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame((state) => {
    const u = material.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uTravel.value = frame.travel;
    u.uBoost.value = frame.boost;
    u.uRes.value.set(size.width, size.height);
    u.uA.value.copy(frame.colors[0]);
    u.uB.value.copy(frame.colors[1]);
    u.uC.value.copy(frame.colors[2]);
  });
  return (
    <mesh renderOrder={-10} frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

function Warp({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const seed = new Float32Array(count * 2 * 3);
    const end = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.6 + Math.pow(Math.random(), 0.7) * 9;
      const z = Math.random() * 64;
      for (let k = 0; k < 2; k++) {
        const j = (i * 2 + k) * 3;
        seed[j] = Math.cos(a) * r;
        seed[j + 1] = Math.sin(a) * r * 0.7;
        seed[j + 2] = z;
        end[i * 2 + k] = k;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 2 * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
    g.setAttribute("aEnd", new THREE.BufferAttribute(end, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    return g;
  }, [count]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: warpVertex,
        fragmentShader: warpFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTravel: { value: 0 },
          uStretch: { value: 0.3 },
          uOpacity: { value: 0.3 },
          uA: { value: new THREE.Color() },
          uB: { value: new THREE.Color() },
        },
      }),
    []
  );
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame(() => {
    const u = material.uniforms;
    u.uTravel.value = frame.travel;
    u.uStretch.value = Math.min(14, 0.25 + frame.speed * 0.12);
    // calm when reading, vivid only while travelling fast
    u.uOpacity.value = Math.min(0.6, 0.1 + frame.speed * 0.018);
    u.uA.value.copy(frame.colors[0]);
    u.uB.value.copy(frame.colors[1]);
  });
  return <lineSegments geometry={geometry} material={material} frustumCulled={false} />;
}

function ParticleBrain({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => buildBrain(count), [count]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: 70 },
          uMouse: { value: new THREE.Vector3(99, 99, 0) },
          uDim: { value: 1 },
          uColorA: { value: new THREE.Color() },
          uColorB: { value: new THREE.Color() },
          uColorC: { value: new THREE.Color() },
        },
      }),
    []
  );

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  const mouseWorld = useMemo(() => new THREE.Vector3(99, 99, 0), []);

  useFrame((state, delta) => {
    const u = material.uniforms;
    const dt = Math.min(delta, 0.05);
    u.uTime.value = state.clock.elapsedTime;
    u.uPixelRatio.value = state.viewport.dpr;
    u.uMorph.value = frame.morph;
    // balanced: bright enough to feel alive, never brighter than the text over it
    const through = Math.sin((frame.morph % 1) * Math.PI);
    u.uDim.value = (0.78 - 0.36 * Math.min(1, frame.morph / 0.6)) * (1 - 0.35 * through);
    u.uColorA.value.copy(frame.colors[0]);
    u.uColorB.value.copy(frame.colors[1]);
    u.uColorC.value.copy(frame.colors[2]);

    // project pointer onto z=0 plane
    const cam = state.camera;
    tmp.set(scrollState.mouseX, scrollState.mouseY, 0.5).unproject(cam).sub(cam.position).normalize();
    const dist = -cam.position.z / tmp.z;
    mouseWorld.lerp(tmp.multiplyScalar(dist).add(cam.position), Math.min(1, dt * 6));
    u.uMouse.value.copy(mouseWorld);

    if (group.current) {
      // in the hero the core glows behind the portrait (right side); it drifts to centre as you travel
      const aspect = state.size.width / state.size.height;
      const side = aspect > 1.1 ? Math.min(3.4, 1.3 * aspect + 1.0) : 0;
      const leave = THREE.MathUtils.smoothstep(frame.morph, 0.3, 0.85);
      const targetX = side * (1 - leave);
      group.current.position.x += (targetX - group.current.position.x) * Math.min(1, dt * 3);
      const t = state.clock.elapsedTime;
      group.current.rotation.y += (Math.sin(t * 0.15) * 0.35 + scrollState.mouseX * 0.25 - group.current.rotation.y) * dt * 2;
      group.current.rotation.x += (-scrollState.mouseY * 0.12 - group.current.rotation.x) * dt * 2;
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

export default function Scene() {
  const { count, streaks } = useMemo(() => {
    if (typeof window === "undefined") return { count: 12000, streaks: 900 };
    const small = window.innerWidth < 768;
    const low = (navigator.hardwareConcurrency || 4) <= 4;
    return small || low ? { count: 9000, streaks: 600 } : { count: 18000, streaks: 1400 };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      scrollState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div className="scene" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 7], fov: 50, near: 0.1, far: 120 }}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      >
        <Director />
        <Nebula />
        <Warp count={streaks} />
        <ParticleBrain count={count} />
      </Canvas>
    </div>
  );
}
