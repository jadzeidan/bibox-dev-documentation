# Setup

This chapter groups the practical build and run commands extracted from the repositories.

## Toolchain Overview

| Repository | Main prerequisites |
| --- | --- |
| `bitbox02-firmware` | CMake, ARM GNU toolchain, Rust, Python, Docker, J-Link tools for flashing |
| `bitbox-wallet-app` | Go, Node.js and npm, mobile toolchains for Android and iOS, Qt build deps |
| `bitbox02-api-go` | Go 1.24 |
| `bitbox-api-rs` | Rust toolchain, `wasm-pack` for browser builds, Node.js for sandbox |
| `bitbox-bridge` | Rust toolchain, `libudev-dev` on Linux |
| `bitbox02-backup-recovery` | Node.js, npm, `protobufjs-cli`, Browserify |

## Recommended Order

1. Set up [Common Prerequisites](common.md).
2. Build the [Firmware](firmware.md) simulator first if you are touching protocol or signing flows.
3. Bring up [BitBoxApp](app.md) if you need to exercise real UI flows.
4. Use [API And Library Setup](apis.md) for direct integration work.
5. Add [Bridge Setup](bridge.md) only if the browser environment cannot rely on WebHID.

