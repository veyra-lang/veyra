# Third-party notices

The [Veyra licence](LICENSE) covers the original project. Third-party components retain the terms of their own licences.

## Published site

- The 3D scenes bundle [Three.js](https://github.com/mrdoob/three.js). Each page that embeds it includes the MIT notice in a non-executable script element. Read [the installed version's licence](https://github.com/mrdoob/three.js/blob/dev/LICENSE).
- The workshop embeds [React and React DOM](https://github.com/facebook/react) and Scheduler. Their [MIT notices](docs/workshop/THIRD_PARTY.txt) are included next to the bundle.
- The guide, homepage and benchmarks use Manrope, IBM Plex Mono and Literata. Their font notices are in [fonts.txt](docs/assets/fonts.txt). The gallery and game carry their own notices alongside their embedded fonts. Additional families include Caveat, Comfortaa, Cormorant Garamond, Oswald, Press Start 2P, Russo One and Unbounded. The files are supplied by [Fontsource](https://fontsource.org/).
- The [artwork credits](manual/artwork.md) identify the four generated illustrations. All logos, UI drawings and game geometry were made for the project.

## Benchmarks and tools

The prebuilt Go comparison includes the Go runtime. See the [Go licence](bench/prebuilt/GO-LICENSE.txt). The Rust comparison uses `no_std` and WebAssembly vector intrinsics. See [Rust's licence and notices](https://github.com/rust-lang/rust/blob/master/COPYRIGHT). The freestanding C++ comparison links without a standard library. The source and build flags for each appear under [bench](bench).

The optional relay for local WebRTC tests depends on [Pion TURN](https://github.com/pion/turn). Dependency versions are listed in [go.mod](tools/rtc/go.mod). No relay executable is shipped. The repository uses esbuild, Marked, resvg, TypeScript, Playwright and axe-core for building or testing. See [the lockfile](package-lock.json) for exact dependency versions and registry integrity data. FFmpeg and VS Code packaging tools are supplied separately by the developer.

## npm packages

The compiler has no npm runtime dependencies. The TypeScript package uses [esbuild](https://github.com/evanw/esbuild) to bundle JavaScript, and the transport lab uses [ws](https://github.com/websockets/ws). The React and Vite integrations use the project's installed peer libraries. These libraries are installed separately. Each package includes a licence file, a README and a manifest of its public exports.
