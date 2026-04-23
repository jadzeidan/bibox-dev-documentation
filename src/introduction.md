# Introduction

The BitBox developer stack is centered on a hardware wallet firmware that exposes two externally visible layers:

- a bootloader command protocol for upgrades and low-level maintenance
- a higher-level hardware-wallet API for pairing, device management, key derivation, and signing

Everything else in the ecosystem exists to drive those two layers safely:

- **BitBoxApp** gives end users and developers a Go-backed application with desktop, mobile, and web frontends.
- **`bitbox02-api-go`** is the app's device client library and the reference implementation for host-side pairing and signing flows.
- **`bitbox-api-rs`** offers the same device capabilities in native Rust and in a WASM package that can speak WebHID or the bridge.
- **`bitbox-bridge`** exposes a loopback-only HTTP and WebSocket interface so browser wallets can reach the device through a locally trusted process.
- **`bitbox02-backup-recovery`** reconstructs a mnemonic from a single backup file without talking to the device.

## Supported Assets And Networks

Support is not uniform across repositories, so it is best described by layer:

- **Firmware Bitcoin-family support:** `BTC`, `TBTC`, `RBTC`, `LTC`, `TLTC`, with taproot and RBF enabled for Bitcoin-like networks but not Litecoin-like ones. The Bitcoin signing path also contains silent-payment support hooks.
- **Firmware Ethereum-family support:** Ethereum mainnet, Sepolia, Binance Smart Chain, Optimism, Polygon, Fantom Opera, Arbitrum One, Base, Gnosis Chain, HyperEVM, and Sonic, plus a guarded path for unknown chain IDs after an explicit warning.
- **Firmware Cardano support:** mainnet and testnet.
- **BitBoxApp coin services:** Bitcoin, testnet Bitcoin, Rootstock Bitcoin, Litecoin, testnet Litecoin, Ethereum, and ERC-20 assets. Cardano is present in firmware and both client libraries but not surfaced in the analyzed app code.
- **Bridge:** transport only; coin support depends on the client using the bridge.
- **Backup recovery:** backup protobuf decoding only; it is asset-agnostic because it works on the seed entropy.

## Core Security Properties Derived From The Code

- Firmware authenticity is enforced by the bootloader, which verifies signed firmware containers against embedded root signing keys before handoff.
- Pairing uses **Noise XX over X25519, ChaCha20-Poly1305, and SHA-256** and persists a trusted remote static key on the host side.
- Device unlock is rate limited; the firmware keeps a hard ceiling of `MAX_UNLOCK_ATTEMPTS = 10`.
- Seed material at rest is wrapped with **AES-256-CBC plus HMAC**, while password stretching is delegated to the secure-chip implementation.
- Device attestation binds a host challenge to secure-chip credentials and a stored bootloader hash.
- The browser bridge only accepts loopback connections and challenges unknown origins before allowing device traffic.

## Where The Important Logic Lives

| Concern | Primary repository | Notes |
| --- | --- | --- |
| Boot verification, wallet workflows, signing, backups, attestation | `bitbox02-firmware` | C for low-level platform code, Rust for wallet logic |
| Account model, device management, UI routes, market flows, packaging | `bitbox-wallet-app` | Go backend plus React frontend, reused by Qt and mobile |
| Host-side device protocol in Go | `bitbox02-api-go` | Used directly by the app |
| Host-side device protocol in Rust and WASM | `bitbox-api-rs` | Suitable for native apps and browser SDKs |
| Browser-friendly local device transport | `bitbox-bridge` | WebSocket framing plus HID relay |
| Reading a backup file offline | `bitbox02-backup-recovery` | Browserified JavaScript utility |

## Key Source Anchors

- Firmware API gatekeeping: [`hww/api.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api.rs#L87)
- Firmware pairing transport: [`hww/noise.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/noise.rs)
- Firmware keystore rules: [`keystore.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/keystore.rs#L28)
- App backend composition: [`backend.go`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/backend/backend.go#L204)
- Go API pairing: [`pairing.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/pairing.go#L52)
- Rust API surface: [`lib.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/src/lib.rs#L70)
- Bridge web server: [`web.rs`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/web.rs#L361)
- Backup decoder: [`get_backup.js`](https://github.com/BitBoxSwiss/bitbox02-backup-recovery/blob/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6/js/get_backup.js#L20)

