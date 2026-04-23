# Common Prerequisites

## Clone The Repositories

One workable workspace layout is:

```text
repos/
  bitbox02-firmware/
  bitbox-wallet-app/
  bitbox02-api-go/
  bitbox-api-rs/
  bitbox-bridge/
  bitbox02-backup-recovery/
```

## Toolchains

- Install Git and ensure submodule access is available for the firmware repository.
- Install a current Rust toolchain with `cargo`.
- Install the Go versions requested by each repo:
  - `bitbox-wallet-app`: `go 1.26.0`
  - `bitbox02-api-go`: `go 1.24`
- Install Node.js and npm for the app frontend, Rust WASM packaging, and the recovery tool.

## Linux Packages Often Needed

- `libudev-dev` for `bitbox-bridge`
- whatever your ARM cross toolchain package manager calls `arm-none-eabi-gcc`
- SEGGER J-Link tooling if you need to flash hardware from the firmware repo

## Generated Code To Expect

- firmware protobuf outputs and Rust headers
- app vendored Go modules and web build output
- recovery-tool generated protobuf JavaScript and Browserify bundle

Do not treat generated artifacts as accidental; some repositories check them in on purpose.

