# Cubytel Studio

Web app: map images onto a 3D grid of magnetic cubes, quantize to printer filaments, export multi-color `.3MF` / `.STL`.

## Rules (permanent)
1. **150-line limit:** every file stays under 150 lines. Split helpers instead of growing files. `npm run lines` checks it.
2. **Data-driven config:** theme tokens, filament libraries, physical dimensions and sample patterns live in `src/config/`.
3. **Pure logic layer:** 3D geometry, CIELAB math, quantization and `.3MF` XML packaging live in React-free TypeScript in `src/lib/`.
4. **Minimal stack:** only `next`, `react`, `three`, `@react-three/fiber`, `@react-three/drei`, `jszip`, `lucide-react`, Tailwind CSS. No Shadcn/Radix, no state libraries.
5. **No boilerplate:** strict TypeScript, no dead code, no verbose comments, no landing page.
6. **Subagent routing:**
   - Stages 1 and 2 (UI and state scaffolding): Sonnet, directly.
   - Stage 3 (`faceMapping.ts`, `meshBuilder.ts`, `exporter3mf.ts`) and any hard 3D/geometry debugging: spawn a subagent with `model: "opus"` and clean context.
   - Config-only changes (filament presets, theme tweaks, git commits): spawn a `model: "haiku"` subagent.

## Conventions
- World axes: +X right, +Y up, +Z toward the viewer (front face normal). Cube is centered at the origin. Units: mm.
- Face images are viewed from outside; row 0 is the top row, col 0 the left column. Top face: row 0 is the back edge. Bottom face: row 0 is the front edge.
- A face matrix is `(n*r) x (n*r)` of indices into `project.filaments`.
- Only the surface cubes are printed: `n^3 - (n-2)^3`.

## Layout
`src/types` shared types, `src/config` data, `src/lib` pure logic, `src/hooks/useCubeProject.ts` the only state hook, `src/components` UI, `src/app` Next shell.
