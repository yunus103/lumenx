// Client-only module (the viewer is imported dynamically from an effect, never on the server).

// Touch devices get smaller maps, fewer samples and lower resolution throughout.
export const coarse = matchMedia("(pointer: coarse)").matches;

// Static 3D assets served from public/3d (room bake, textures, Draco decoder) under a version segment that
// next.config rewrites away: browsers keep them for a year without asking again, so changing, adding or removing
// any file in public/3d means bumping the version here.
export const ASSETS = "/3d/v1";
