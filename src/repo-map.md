# Repository Map

This section is the quickest way to orient yourself before changing code. It focuses on where responsibilities are split, not on every directory in the trees.

## Top-Level Roles

| Repository | Main languages | Build system | What it owns |
| --- | --- | --- | --- |
| `bitbox02-firmware` | C, Rust, Python, CMake | `Makefile` + `CMakeLists.txt` | Bootloader, firmware, simulator, secure-chip drivers, protobuf definitions, flashing scripts |
| `bitbox-wallet-app` | Go, TypeScript, React, shell | `Makefile`, `go.mod`, `package.json` | End-user application backend, web UI, Qt shell, Android and iOS wrappers |
| `bitbox02-api-go` | Go | `go.mod`, GitHub Actions | Host-side firmware and bootloader client, sample commands |
| `bitbox-api-rs` | Rust, WASM | `Cargo.toml`, `Makefile` | Native Rust API, browser bindings, examples, tests |
| `bitbox-bridge` | Rust | Cargo workspace | Local browser bridge, HID relay, U2F framing |
| `bitbox02-backup-recovery` | JavaScript | `package.json` | Offline backup parser and mnemonic reconstruction |

## Important Directories

### `bitbox02-firmware`

- `src/bootloader`: boot image validation, firmware handoff, device maintenance commands.
- `src/rust/bitbox02-rust/src/hww`: wallet API, coin handlers, pairing, and workflow state machine.
- `src/securechip`, `src/atecc`, `src/optiga`: secure-chip integration layers.
- `src/memory`: persistent settings, attestation values, multisig registry, pairing keys, bootloader flags.
- `src/ui`, `src/usb`, `src/touch`, `src/da14531`: transport and user-interaction surfaces.
- `test` and `src/rust/.../tests`: C and Rust unit coverage.

### `bitbox-wallet-app`

- `backend`: device abstraction, accounts, coin services, rates, market, notes, handlers, auth, mobile server.
- `frontends/web`: React/Vite UI and route tree used by desktop and mobile shells.
- `frontends/qt`, `frontends/android`, `frontends/ios`: packaging and native shell code.
- `cmd/servewallet`: development entrypoint used by most local workflows.

### `bitbox02-api-go`

- `api/firmware`: pairing, device state, coin APIs, attestation, backup and restore.
- `api/bootloader`: low-level upgrade and maintenance commands.
- `communication/u2fhid`: HID transport implementation.
- `cmd/*`: examples for bootloader, payment requests, miniscript, ETH signing, and simulator work.

### `bitbox-api-rs`

- `src/lib.rs`: main device abstraction and shared error handling.
- `src/btc.rs`, `src/eth.rs`, `src/cardano.rs`: coin-specific public APIs.
- `src/wasm`: JS-facing wrappers and transport selection.
- `examples`: copy-pasteable integration samples.

### `bitbox-bridge`

- `bitbox-bridge/src/main.rs`: daemon bootstrap and process lifecycle.
- `bitbox-bridge/src/web.rs`: HTTP routes, WebSocket upgrade path, host and origin policy.
- `bitbox-bridge/src/usb.rs`: device discovery, acquisition, and data relay.
- `u2fframing`: packet framing between WebSocket messages and HID reports.

### `bitbox02-backup-recovery`

- `messages/backup.proto`: backup format mirrored from the firmware.
- `js/get_backup.js`: browser-side decoder.
- `backup.html`: minimal single-page UI.

## Cross-Repository Dependency Spine

```mermaid
flowchart TD
    FW["bitbox02-firmware"] --> Go["bitbox02-api-go"]
    FW --> Rs["bitbox-api-rs"]
    Go --> App["bitbox-wallet-app"]
    Rs --> Wasm["bitbox-api-rs WASM"]
    Wasm --> Bridge["bitbox-bridge"]
    Bridge --> FW
    FW --> Backup["bitbox02-backup-recovery"]
```

## Code Paths Worth Memorizing

- Pairing: firmware `hww/noise.rs` -> Go `api/firmware/pairing.go` -> app device wrapper `backend/devices/bitbox02/device.go`
- Bootloader upgrade: firmware `src/bootloader/bootloader.c` -> Go `api/bootloader/device.go` -> app `backend/devices/bitbox02bootloader/device.go`
- Bitcoin signing: firmware `hww/api/bitcoin/signtx.rs` -> Go and Rust BTC APIs -> app account handlers
- Ethereum typed-message signing: firmware `hww/api/ethereum/*` -> Go `api/firmware/eth.go` -> Rust `src/eth.rs`
- Backup decode: firmware `backup.rs` and `messages/backup.proto` -> `bitbox02-backup-recovery/js/get_backup.js`

