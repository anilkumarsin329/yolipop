"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertex = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const fragment = /* glsl */ `
  uniform float uOpacity; varying vec3 vN; varying vec3 vV;
  void main() {
    float rim = pow(1.0 - max(dot(vN, vV), 0.0), 2.4);
    float spark = smoothstep(0.93, 0.97, dot(vN, normalize(vec3(-0.45, 0.6, 0.65))));
    float glow = smoothstep(0.75, 1.0, dot(vN, normalize(vec3(0.5, -0.6, 0.4)))) * 0.25;
    gl_FragColor = vec4(vec3(1.0), clamp(rim * 0.85 + spark + glow, 0.0, 1.0) * uOpacity);
    #include <colorspace_fragment>
  }`;

const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/** Rising carbonation. `ceiling` hides bubbles above the liquid line. */
export function Bubbles3D({ count = 60, opacity, ceiling }: { count?: number; opacity: () => number; ceiling?: () => number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const viewport = useThree((s) => s.viewport);
  const uniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);
  const seeds = useMemo(
    () => Array.from({ length: count }, (_, i) => ({ x: hash(i) - 0.5, y: hash(i + 50), z: hash(i + 99) * 5 - 3, r: 0.035 + hash(i + 7) ** 3 * 0.24, v: 0.35 + hash(i + 21) * 0.6, p: hash(i + 3) * 6.28 })),
    [count],
  );
  const m = useMemo(() => new THREE.Matrix4(), []);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const material = mesh.current.material as THREE.ShaderMaterial;
    const o = opacity();
    material.uniforms.uOpacity.value = o;
    mesh.current.visible = o > 0.01;
    if (!mesh.current.visible) return;
    const t = clock.elapsedTime;
    const top = ceiling?.() ?? Infinity;
    const H = viewport.height * 1.4;
    seeds.forEach((s, i) => {
      const y = ((s.y * H + t * s.v) % H) - H / 2;
      const r = y > top ? 0 : s.r;
      m.makeScale(r, r, r);
      m.setPosition(s.x * viewport.width * 1.25 + Math.sin(t * 1.3 + s.p) * 0.14, y, s.z);
      mesh.current!.setMatrixAt(i, m);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false} renderOrder={5}>
      <sphereGeometry args={[1, 16, 12]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} toneMapped={false} />
    </instancedMesh>
  );
}
