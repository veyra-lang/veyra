# Veyra in motion

One mark, ten independent entrances. Each lands on the same three sails. Open `index.html` in the downloaded kit to compare them offline or use the [online player](https://veyra-lang.github.io/veyra/mark/).

| Key | Cut | Motion | Best fit |
| --- | --- | ---: | --- |
| 1 | Slipstream | 610 ms | Three speed lines turn into the blades. A compact signature for a header or tool. |
| 2 | Fold | 720 ms | Three folded planes flip from the orange reverse to the printed side. |
| 3 | Aperture | 680 ms | The negative space opens from the centre of a disc. |
| 4 | Impact | 560 ms | A three-way collision punches out the hub. Use for a single event. |
| 5 | Bricks | 760 ms | Blocks fly to their positions and close the gaps. A natural fit for the voxel demo. |
| 6 | Compass | 840 ms | A moving construction line traces the quadratic profiles. |
| 7 | Cut | 520 ms | Three full-width passes carve the mark out of the frame. |
| 8 | Type | 700 ms | The five letters take the lead. Use the title version for the complete effect. |
| 9 | Orbit | 810 ms | Three traces leave a circular path and settle into the blades. |
| 0 | Vortex | 790 ms | Nested outlines collapse into the mark. Use at a larger size. |

## Choose an export

- `slipstream.svg` is the full title on its own background. It plays once in a browser. Use it as an image for a short introduction.
- `slipstream-light.svg` is a transparent symbol for pale surfaces. `slipstream-dark.svg` is the corresponding symbol for dark surfaces. All ten cuts have both versions.
- `slipstream.mp4` is the title in 1920 × 1080 at 60 fps, with a short hold after the motion. There is no audio track.
- `mark.svg` is the static, single-colour outline. In inline SVG its fill follows the surrounding text colour.

The SVG files use CSS keyframes. A reduced-motion preference or a viewer without CSS animation displays the resting mark. The player has independent controls for loop, speed, surface and time. Arrow keys select a cut. Space replays or pauses. A title movie always keeps its original art direction.

The package includes the Veyra source for motion paths, `sails.vey`, and a compiled WebAssembly module. The [drawing code](https://github.com/veyra-lang/labs/blob/69fbe60ed2068a4ae3b0a8fb61f317ad8cf29d64/brand/motion.mjs) adds trails, ink and custom lettering. To rebuild from the repository, run `node tools/films.mjs` with FFmpeg on the path, then `node tools/motion.mjs`. The videos and SVG files use the same frame function.
