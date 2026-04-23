# Firmware Internals

## Layer Split

The firmware repository is intentionally mixed-language:

- **C** owns startup, bootloader, MCU integration, HID and USB surfaces, memory layout, and low-level hardware modules.
- **Rust** owns most hardware-wallet behavior: protobuf request dispatch, signing workflows, pairing, keystore logic, backups, attestation, and coin support.

This is visible directly in the tree:

- `src/bootloader`, `src/platform`, `src/usb`, `src/ui`, `src/memory` in C
- `src/rust/bitbox02-rust/src/*` in Rust

## Boot Path

```mermaid
flowchart TD
    Reset["Reset vector"] --> Boot["Bootloader startup"]
    Boot --> Verify["Verify signed firmware image"]
    Verify -- fail --> Stay["Stay in bootloader / maintenance mode"]
    Verify -- pass --> Jump["Jump to firmware"]
    Jump --> Main["Firmware main loop"]
    Main --> API["Rust HWW API dispatcher"]
```

The bootloader and the main firmware are built as separate targets with multiple product and locking variants, including development, production, BTC-only, and Nova-related combinations.

## Runtime Subsystems

### Transport And Session Layer

- U2F HID and USB framing terminate in the firmware's communication code.
- Noise wraps higher-level protobuf traffic.
- BLE support for Nova-related hardware is wired through the `da14531` directory and Bluetooth API handlers.

### State And Persistence

`src/memory` stores:

- Noise static keys
- attestation bootloader hashes
- multisig registry data
- bootloader flags
- other product and settings state

This memory layer is a dependency of both bootloader and firmware flows, which is why migration changes there are high risk.

### Wallet Logic

The Rust `hww/api` modules implement feature-specific request handling:

- backup and restore
- Bitcoin
- Ethereum
- Cardano
- BIP85
- system and device info
- password and name changes
- SD card interaction

### Secure-Chip Interaction

The secure-chip path is abstracted enough to support different secure-chip families. Password stretching and attestation are both tied into that abstraction, and the bootloader can report the secure-chip or hardware type through its maintenance protocol.

## Internal Boundaries Worth Preserving

- Keep bootloader verification logic independent from host tooling assumptions.
- Keep protobuf message changes coordinated with the Go and Rust client libraries.
- Keep UI approval logic close to the firmware workflow code rather than reproducing it on the host.
- Keep cryptographic validation on the device side wherever possible; host-side prechecks are convenience features, not security boundaries.

## Source Anchors

- [`src/CMakeLists.txt`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/CMakeLists.txt)
- [`src/bootloader/bootloader.c`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/bootloader/bootloader.c)
- [`src/memory/memory.c`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/memory/memory.c#L650)
- [`src/rust/bitbox02-rust/src/main_loop.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/main_loop.rs)

