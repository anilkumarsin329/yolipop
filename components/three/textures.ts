import * as THREE from "three";
import type { FlavourKey } from "@/config/flavours";
import type { FruitName } from "@/lib/brand/fruit-svgs";

/** Decodes off the main thread, so loading a label never blocks scrolling. */
async function load(file: string, flip: boolean, setup: (t: THREE.Texture) => void) {
  const response = await fetch(`/images/textures/${file}.webp`);
  if (!response.ok) throw new Error(`Texture failed to load: ${file}`);
  const bitmap = await createImageBitmap(await response.blob(), { imageOrientation: flip ? "flipY" : "from-image", premultiplyAlpha: "none", colorSpaceConversion: "none" });
  const t = new THREE.Texture(bitmap);
  t.flipY = false;
  setup(t);
  t.needsUpdate = true;
  return t;
}

const cache = new Map<string, Promise<THREE.Texture>>();
function cached(file: string, flip: boolean, setup: (t: THREE.Texture) => void) {
  let entry = cache.get(file);
  if (!entry) {
    entry = load(file, flip, setup);
    entry.catch(() => cache.delete(file));
    cache.set(file, entry);
  }
  return entry;
}

export type LabelSize = 1280 | 2048;

export const getLabelTexture = (key: FlavourKey, size: LabelSize) =>
  cached(`label-${key}-${size}`, true, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = size > 1280 ? 8 : 4;
  });

export const getFruitTexture = (name: Extract<FruitName, "passion" | "lime">) =>
  cached(`fruit-${name}`, true, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
  });

/** Normal map of cold-can droplets. */
export const getCondensationMap = () =>
  cached("droplets", false, (t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 3.6);
  });

let studioLight: Promise<THREE.CubeTexture> | null = null;

/**
 * Prefiltered reflections: six cube faces per level, 128px down to 2px, packed as RGB9E5.
 * This is the layout three r188 uses for its own PMREMs. The last level only pads the
 * list, because three counts one level fewer for uploaded cubes than for rendered ones.
 */
export function getStudioLight() {
  studioLight ??= (async () => {
    const response = await fetch("/images/textures/studio-light.bin");
    if (!response.ok || !response.body) throw new Error("Studio light failed to load");
    const data = new Uint32Array(await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
    let offset = 0;
    const levels = Array.from({ length: 7 }, (_, level) => {
      const size = 128 >> level;
      const faces = Array.from({ length: 6 }, () => {
        const face = new THREE.DataTexture(data.subarray(offset, offset + size * size), size, size, THREE.RGBFormat, THREE.UnsignedInt5999Type);
        offset += size * size;
        return face;
      });
      return { image: faces, width: size, height: size };
    });
    const t = new THREE.CubeTexture(levels[0].image);
    t.mipmaps = levels.slice(1).map((l) => ({ ...l, width: l.width * 2, height: l.height * 2 })) as unknown as THREE.CubeTexture[];
    t.format = THREE.RGBFormat;
    t.type = THREE.UnsignedInt5999Type;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = false;
    t.isPMREMTexture = true;
    t.needsUpdate = true;
    return t;
  })();
  studioLight.catch(() => (studioLight = null));
  return studioLight;
}
