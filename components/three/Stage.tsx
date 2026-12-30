"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { whenQuiet } from "@/lib/quiet";

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/**
 * Gets everything onto the GPU before the first visible frame: shaders compile in the
 * background, textures upload one per frame, then one hidden draw covers every object,
 * including those that only appear later in the scroll.
 */
function Warmup({ onReady }: { onReady: () => void }) {
  const get = useThree((s) => s.get);
  const done = useRef(onReady);
  useEffect(() => {
    let live = true;
    const { gl, scene, camera } = get();
    const run = async () => {
      await gl.compileAsync(scene, camera);
      const textures = new Set<THREE.Texture>();
      if (scene.environment) textures.add(scene.environment);
      scene.traverse((o) => {
        const material = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
        if (material?.map) textures.add(material.map);
        if (material?.clearcoatNormalMap) textures.add(material.clearcoatNormalMap);
      });
      for (const t of textures) {
        await nextFrame();
        if (!live) return;
        gl.initTexture(t);
      }
      await nextFrame();
      if (!live) return;
      const saved: [THREE.Object3D, boolean, boolean][] = [];
      scene.traverse((o) => {
        saved.push([o, o.visible, o.frustumCulled]);
        o.visible = true;
        o.frustumCulled = false;
      });
      gl.render(scene, camera);
      for (const [o, visible, culled] of saved) {
        o.visible = visible;
        o.frustumCulled = culled;
      }
      done.current();
    };
    void run();
    return () => {
      live = false;
    };
  }, [get]);
  return null;
}

/** Steps the resolution down on devices that can't hold a smooth frame rate, but never mid-scroll. */
function AdaptiveResolution() {
  const get = useThree((s) => s.get);
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);
  return (
    <PerformanceMonitor
      onDecline={() => {
        cancel.current?.();
        cancel.current = whenQuiet(() => {
          const { viewport, setDpr } = get();
          if (viewport.dpr > 0.8) setDpr(Math.max(0.8, viewport.dpr * 0.8));
        }, 250);
      }}
    />
  );
}

/** If WebGL or an asset fails, the page keeps its still artwork. */
class Fallback extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}

export function Stage({ active, height, fallback, onReady, children }: { active: boolean; height: number; fallback?: ReactNode; onReady?: () => void; children: ReactNode }) {
  const [warm, setWarm] = useState(false);
  return (
    <Fallback fallback={fallback}>
      <Canvas
        frameloop={active && warm ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, height, 16], fov: 28, near: 1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.08 }}
        style={{ pointerEvents: "none" }}
        aria-hidden
      >
        {children}
        {warm && <AdaptiveResolution />}
        <Warmup
          onReady={() => {
            setWarm(true);
            onReady?.();
          }}
        />
      </Canvas>
    </Fallback>
  );
}
