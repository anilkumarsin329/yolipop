"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const wave = /* glsl */ `
  uniform float uTime;
  float waveAt(vec2 p) {
    return 0.13 * sin(p.x * 0.9 + uTime * 1.2) + 0.075 * sin(p.x * 1.9 - uTime * 1.0 + p.y * 0.8)
         + 0.05 * sin(p.y * 1.5 + uTime * 0.9) + 0.03 * sin(p.x * 3.7 + p.y * 2.1 + uTime * 1.8);
  }`;

const sheetVertex = /* glsl */ `
  ${wave}
  uniform float uZ; varying float vDepth; varying vec2 vP;
  void main() {
    vec3 p = position;
    float h = waveAt(vec2(p.x, uZ));
    p.y += h * uv.y;
    vDepth = (1.0 - uv.y) * 16.0;
    vP = p.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const sheetFragment = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uLight; uniform float uTime; uniform float uFade;
  varying float vDepth; varying vec2 vP;
  float bubble(vec2 p, float s, float speed) {
    p = vec2(p.x, p.y - uTime * speed) * s;
    vec2 c = floor(p); vec2 f = fract(p) - 0.5;
    float r = fract(sin(dot(c, vec2(12.98, 78.23))) * 43758.5);
    f += (vec2(r, fract(r * 7.7)) - 0.5) * 0.5;
    float d = length(f); float R = 0.06 + 0.12 * fract(r * 3.3);
    return step(0.62, r) * (smoothstep(R, R - 0.03, d) - 0.75 * smoothstep(R - 0.05, R - 0.09, d));
  }
  void main() {
    float body = smoothstep(0.0, 1.25, vDepth);
    vec3 col = mix(uLight, uColor, body);
    float rim = smoothstep(0.09, 0.0, vDepth) * 0.75;
    col = mix(col, vec3(1.0), rim * 0.7);
    float b = bubble(vP, 1.6, 0.5) + bubble(vP + 3.1, 2.7, 0.8);
    col = mix(col, vec3(1.0), b * 0.2 * (1.0 - smoothstep(3.0, 6.0, vDepth)));
    float alpha = mix(0.66, 0.985, smoothstep(0.0, 1.5, vDepth));
    gl_FragColor = vec4(col, alpha * uFade);
    #include <colorspace_fragment>
  }`;

/**
 * A glossy body of soda: a displaced, reflective surface meeting a translucent
 * front sheet. Raise `level` past the top of the frame to flood the screen.
 */
export function Liquid({ color, light, level, fade, z = 2.3 }: { color: string; light: string; level: () => number; fade: () => number; z?: number }) {
  const group = useRef<THREE.Group>(null);
  const width = useThree((s) => s.viewport.width) * 2.6 + 6;

  const { surface, sheet, time } = useMemo(() => {
    const time = { value: 0 };
    const surface = new THREE.MeshPhysicalMaterial({ color, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.55, transparent: true });
    surface.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${wave}`)
        .replace(
          "#include <beginnormal_vertex>",
          `vec2 wp = position.xz; float e = 0.05; float h0 = waveAt(wp);
           vec3 objectNormal = normalize(vec3(h0 - waveAt(wp + vec2(e, 0.0)), e, h0 - waveAt(wp + vec2(0.0, e))));`,
        )
        .replace("#include <begin_vertex>", "vec3 transformed = position; transformed.y += h0;");
    };
    const sheet = new THREE.ShaderMaterial({
      vertexShader: sheetVertex,
      fragmentShader: sheetFragment,
      uniforms: { uTime: time, uZ: { value: z }, uFade: { value: 1 }, uColor: { value: new THREE.Color(color) }, uLight: { value: new THREE.Color(light) } },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    return { surface, sheet, time };
  }, [color, light, z]);

  const plane = useMemo(() => {
    const depth = 11;
    const g = new THREE.PlaneGeometry(width, depth, 80, 24);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, z - depth / 2);
    return g;
  }, [width, z]);
  const front = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, 16, 110, 1);
    g.translate(0, -8, 0);
    return g;
  }, [width]);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const f = fade();
    group.current.visible = f > 0.005;
    group.current.position.y = level();
    time.value = clock.elapsedTime;
    sheet.uniforms.uFade.value = f;
    surface.opacity = f;
  });

  return (
    <group ref={group}>
      <mesh geometry={plane} material={surface} renderOrder={1} />
      <mesh geometry={front} material={sheet} position-z={z} renderOrder={3} />
    </group>
  );
}
