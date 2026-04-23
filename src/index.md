# BitBox Developer Documentation

This book documents the BitBoxSwiss repositories that matter when you build on, contribute to, or integrate with the BitBox hardware wallet stack:

- `bitbox02-firmware`
- `bitbox-wallet-app`
- `bitbox02-api-go`
- `bitbox-api-rs`
- `bitbox-bridge`
- `bitbox02-backup-recovery`

The content here is derived from code analysis of the repository states checked on 2026-04-23, not from the basic hand-written docs already present in those repositories. See [Source Revisions](source-revisions.md) for the exact commits and release tags used as anchors.

## Who This Book Is For

- Firmware contributors working on the boot chain, secure-chip integration, transaction flows, or platform support.
- App contributors working in the Go backend, React frontend, Qt wrapper, or mobile shells.
- Library consumers integrating BitBox02 support into Go, Rust, WebAssembly, or browser-based applications.
- Security reviewers who need to trace how pairing, signing, attestation, backup handling, and upgrade flows are implemented.

## What The Stack Looks Like

```mermaid
flowchart LR
    User["Developer Or End User"] --> App["BitBoxApp"]
    User --> Go["bitbox02-api-go"]
    User --> Rs["bitbox-api-rs / WASM"]
    Browser["Browser Dapp"] --> Bridge["bitbox-bridge"]
    Bridge --> Device["BitBox02 / BitBox Nova"]
    App --> Go
    Go --> Device
    Rs --> Device
    Rs --> Bridge
    Device --> FW["bitbox02-firmware"]
    FW --> Backup["SD Card Backup Files"]
    Backup --> Recovery["bitbox02-backup-recovery"]
```

## Main Technical Themes

- The device protocol is split between a bootloader command set and a protobuf-based hardware-wallet API wrapped in Noise.
- The firmware is a mixed C and Rust codebase: boot and hardware layers stay in C, while most wallet logic lives in Rust.
- BitBoxApp is a multi-platform application with a Go service layer and a React web UI reused by desktop and mobile shells.
- The Go and Rust libraries expose the same core device workflows: connect, pair, unlock, derive keys, and sign Bitcoin, Ethereum, and Cardano payloads.
- `bitbox-bridge` is a loopback-only local daemon for browser integrations that cannot talk to HID directly.
- `bitbox02-backup-recovery` is intentionally narrow: it decodes a backup protobuf and reconstructs a mnemonic from the stored entropy.

## Reading Order

1. Start with [Introduction](introduction.md) and [Repository Map](repo-map.md).
2. Use [Features](features/index.md) to understand what exists and where it lives.
3. Jump to [Architecture](architecture/index.md) before making non-trivial changes.
4. Use [API Reference](api/index.md) when building integrations.
5. Keep [Testing](testing.md) and [Troubleshooting](troubleshooting.md) open while iterating.

## Security Scope

> **Security note:** several flows in this stack are intentionally conservative. The bootloader verifies signed firmware, pairing is stateful and user-confirmed, unlock attempts are bounded, and the bridge is loopback-only with origin checks. Treat any change in those areas as security-sensitive even if the diff looks small.

