"use client";

import { use } from "react";
import { getStudioLight } from "./textures";

/** Softbox reflections come from a prefiltered file, so nothing is computed on the visitor's device. */
export function StudioLights() {
  const light = use(getStudioLight());
  return (
    <>
      <primitive attach="environment" object={light} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 7, 6]} intensity={1.9} />
    </>
  );
}
