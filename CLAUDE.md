# Pixflip Studio

Web app: map images onto a 3D grid of magnetic cubes, quantize to printer filaments, export multi-color `.3MF` / `.STL`.

## Rules (permanent)
1. **150-line limit:** every file stays under 150 lines. Split helpers instead of growing files. `npm run lines` checks it.
2. **Data-driven config:** theme tokens, filament libraries, physical dimensions and sample patterns live in `src/config/`.
3. **Logic layer:** 3D geometry, CIELAB math, quantization and `.3MF` XML packaging live in React-free TypeScript in `src/lib/`. Two files there touch the browser on purpose: `quantizer.ts` (canvas rasterising) and `instanceLayout.ts` (three.js buffers). Everything else stays DOM-free.
4. **Minimal stack:** only `next`, `react`, `three`, `@react-three/fiber`, `@react-three/drei`, `jszip`, `lucide-react`, Tailwind CSS. No Shadcn/Radix, no state libraries.
5. **No boilerplate:** strict TypeScript, no dead code, no verbose comments, no landing page.
6. **Subagent routing:**
   - Stages 1 and 2 (UI and state scaffolding): Sonnet, directly.
   - Stage 3 (`faceMapping.ts`, `meshBuilder.ts`, `exporter3mf.ts`) and any hard 3D/geometry debugging: spawn a subagent with `model: "opus"` and clean context.
   - Config-only changes (filament presets, theme tweaks, git commits): spawn a `model: "haiku"` subagent.

## Conventions
- Model: a flat wall of `cols x rows` separate cubes (one cube thick). Every cube has 6 faces. There are 6 full images, one per `FaceId`; each is `(rows*r) x (cols*r)` indices into `project.filaments`. Cube (x,y) carries the r x r block of each image at its own position. Cubes rotate in place, so there is no mirroring.
- World axes: +X right, +Y up, +Z toward the viewer. Wall centered at the origin in X/Y. Units: mm.
- Face images are viewed from outside; row 0 is the top row, col 0 the left column. `faceBasis` in `faceMapping.ts` is the single source of truth for u (right), v (down) and the normal.
- Default mode: only the front carries the image; every other face is one solid user-chosen filament (`project.side`, applied in `projectOps.applySide`). Unticking "Same color on all other sides" gives six independent images.
- Auto settings (`autoFit.ts`, `autoSettings`) pick grid, px per cube and color count from the image; used on the first image and by the "Auto best settings" button.
- Cube count is `cols * rows`; 6 magnets per cube.

## Layout
`src/types` shared types, `src/config` data, `src/lib` pure logic, `src/hooks/useCubeProject.ts` the only state hook, `src/components` UI, `src/app` Next shell.
- Two builders render the same model and must stay in step: `meshBuilder.ts` (print geometry: merged rects, chassis inset by `tileMm`, edge strips owned by Y > Z > X) and `instanceLayout.ts` (viewport preview: one box per pixel). Shared pieces live in `faceMapping.ts` (`faceBasis`, `cubeCenter`, `explodedCenter`, `dims`, `cubeCount`). Change both when the tile layout changes.
- Tile instance index is `tileIndex(face,row,col,w,h)` in `instanceLayout.ts`; its inverse is `tileAt`.
- `TURN` in the hook is the rotate-click order: front, right, back, left, top, bottom.
- Local `useState` in UI components is fine for view-only state; project data lives only in `useCubeProject`.
