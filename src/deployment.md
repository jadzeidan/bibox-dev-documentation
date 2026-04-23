# Deployment

## Firmware Releases And Flashing

Release orientation in the firmware repo is tag-based, with recent tags such as `firmware/v9.26.1`. Deployment and debugging paths visible in the repo include:

- signed firmware container creation through the firmware build system
- J-Link flashing scripts for bootloader, firmware, and factory setup
- separate build targets for multi, BTC-only, and Nova-related variants

For development hardware, the Makefile exposes direct flash targets. For production-like paths, rely on the bootloader upgrade flow exercised through `bitbox02-api-go` and BitBoxApp instead of manually writing raw binaries.

## BitBoxApp Packaging

Deployment targets visible in the Makefile and CI include:

- Qt packages for Linux, macOS, and Windows
- Android debug and release artifacts
- iOS builds
- desktop-specific macOS checks and DMG creation

The app also embeds firmware upgrade assets for bootloader upgrade flows, so release work often spans both the app and firmware repositories.

## Go API And Rust API Publishing

The Go API repository does not expose a separate packaging script in the analyzed state; it is consumed as a Go module.

The Rust API repository supports:

- native crate builds
- WASM packaging through `wasm-pack`
- a sandbox for browser-side verification

If you change public library APIs, plan a coordinated release note or version bump rather than treating it as an internal-only change.

## Bridge Packaging

The bridge CI explicitly builds Linux release artifacts and packages:

- raw binary
- `.tar.bz2`
- `.deb`
- `.rpm`

Source:

- [`bitbox-bridge/.github/workflows/ci.yml`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/.github/workflows/ci.yml)

## Publishing This mdBook On GitHub Pages

This documentation repo includes `.github/workflows/deploy-pages.yml`, which:

1. installs Rust
2. installs `mdbook`
3. runs `mdbook build`
4. uploads the generated `book/` directory to GitHub Pages

Local validation:

```sh
mdbook build
mdbook serve
```

If your final GitHub repository name differs from `bibox-dev-documentation`, update `site-url` in `book.toml`.

