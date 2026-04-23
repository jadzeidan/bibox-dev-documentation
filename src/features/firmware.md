# Firmware Features

The firmware is where the security model actually lives. The device codebase is not just transaction signing logic; it includes boot-time verification, persistent state management, secure-chip integration, UI flows, transport handling, and product gating.

## Bootloader And Secure Boot

The bootloader implements a compact command protocol for erase, write, signature upload, version query, hash query, reboot, screen-rotation flags, and hardware-type query. In the analyzed code the command bytes include:

- `e`: erase firmware area
- `w`: write firmware chunk
- `s`: upload signature data
- `v`: query version information
- `h`: query hashes
- `r`: reboot
- `f`: screen rotate
- `H`: toggle firmware-hash display
- `W`: query hardware or secure-chip information

The bootloader validates a signed firmware container before booting the main image and computes hashes that combine the version with the firmware image hash. This is the root of the upgrade trust model used by BitBoxApp and `bitbox02-api-go`.

Sources:

- [`src/bootloader/bootloader.c`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/bootloader/bootloader.c)
- [`api/bootloader/device.go` in the Go client](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/bootloader/device.go#L119)

## Wallet API State Machine

The main hardware-wallet API is dispatched from Rust in `hww/api.rs`. Requests are admitted by a state gate that distinguishes at least four conditions:

- uninitialized
- seeded
- initialized and locked
- initialized and unlocked

That gate is why some operations, such as backup creation or device-name changes, are unavailable until the seed exists and the device is unlocked.

Source:

- [`hww/api.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api.rs#L87)

## Pairing And Session Encryption

Pairing uses a Noise handshake initialized from a device-side static private key stored in persistent memory. The host and device derive a channel binding hash, which is rendered to the user as four groups of five base32 characters. On USB, the host must generally confirm the code; on BLE-capable paths the firmware allows different confirmation behavior because Bluetooth pairing already has its own code exchange.

```mermaid
sequenceDiagram
    participant Host
    participant Device
    participant User
    Host->>Device: Start Noise XX handshake
    Device->>Host: Static and ephemeral handshake payloads
    Host->>Host: Compute channel hash
    Device->>Device: Check whether host static key is already trusted
    alt trusted host key
        Device-->>Host: Pairing already known
    else new or untrusted host key
        Host->>User: Show pairing code
        Device->>User: Show pairing code
        User->>Host: Confirm match
        Host->>Device: Persist trust decision
    end
```

Sources:

- [`hww/noise.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/noise.rs)
- [`workflow/pairing.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/workflow/pairing.rs)
- [`api/firmware/pairing.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/pairing.go#L52)

## Seed Storage, Unlock, And BIP39

The keystore layer stores the encrypted seed together with metadata needed for unlock and derived-key operations. Important implementation traits from `keystore.rs`:

- unlock attempts are capped at `10`
- retained seed buffers in RAM are re-encrypted before being cached
- password stretching is delegated to the secure-chip implementation
- BIP39 passphrase flows are supported
- BIP85 derivation is built into the firmware API

The implementation explicitly references anti-klepto support and contains tests for both secp256k1 ECDSA and Schnorr signing helpers.

> **Security note:** changes in `keystore.rs`, `memory.c`, or secure-chip abstractions affect the seed handling and unlock boundary directly. Treat refactors there as security work, not cleanup.

Sources:

- [`keystore.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/keystore.rs#L28)
- [`bitbox02_smarteeprom.c`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/memory/bitbox02_smarteeprom.c#L117)

## Bitcoin Features

The Bitcoin signing stack is one of the deepest parts of the firmware. The Rust implementation in `hww/api/bitcoin/signtx.rs` streams the signing session as a sequence of `BtcSignNextResponse` messages and validates host-supplied previous transactions before signing.

Capabilities visible in the analyzed code include:

- simple single-sig accounts
- multisig and policy-based accounts
- taproot on supported Bitcoin networks
- anti-klepto host nonce commitments
- OP_RETURN validation and display
- payment request support
- silent-payment support hooks

The host provides previous transactions incrementally; the device recomputes the transaction hashes and checks them against each input's `prev_out_hash` before it accepts the signing context.

Pseudo-flow:

```text
receive sign-init
validate keypaths and script configs
for each input:
  request prevtx metadata and chunks
  recompute prevtx hash
  reject if hash does not match referenced prevout
review outputs on device UI
optionally perform anti-klepto roundtrip
produce signatures and response stream
```

Sources:

- [`signtx.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api/bitcoin/signtx.rs#L33)
- [`bitcoin/params.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api/bitcoin/params.rs)

## Ethereum Features

Ethereum support includes more than plain legacy transactions:

- legacy transactions
- EIP-1559 transactions
- ERC-20 transfer decoding using the `a9059cbb` selector
- EIP-712 typed message signing
- large-data chunking for contract calls
- warnings for unknown contracts and unknown chain IDs

Fee calculation happens on-device from the gas parameters supplied by the host. When typed messages or calldata are too large, the host and device switch into a chunked exchange rather than shipping everything as one blob.

Sources:

- [`ethereum/sign.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api/ethereum/sign.rs)
- [`ethereum/params.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api/ethereum/params.rs)
- [`bitbox02-api-go/api/firmware/eth.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/eth.go#L698)

## Cardano Features

Cardano support is implemented in firmware and surfaced through both API libraries. The signing flow validates expected keypaths for Shelley payment and stake keys, computes transaction-body hashes over CBOR, and emits Ed25519 witnesses. The code also supports:

- network-specific address handling for mainnet and testnet
- certificates and withdrawals
- native tokens
- asset fingerprint construction using a Blake2b plus Bech32 scheme
- validity interval checks using slot and epoch logic for mainnet

Source:

- [`cardano/sign_transaction.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api/cardano/sign_transaction.rs#L24)
- [`cardano/params.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api/cardano/params.rs)

## Backups And Recovery

The backup subsystem writes three identical backup files to the SD card. Each backup stores a fixed 32-byte seed field plus a separate `seed_length`, metadata, and checksum. When loading, the firmware first tries a direct decode and then falls back to bitwise majority recovery across the three copies if corruption is detected.

That "triple-write plus majority vote" behavior is a firmware feature; the browser-side recovery tool only decodes a single file and does not reimplement the multi-copy correction path.

Sources:

- [`backup.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/backup.rs#L112)
- [`messages/backup.proto` in the recovery repo](https://github.com/BitBoxSwiss/bitbox02-backup-recovery/blob/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6/messages/backup.proto#L13)

## Attestation And Device Identity

The attestation flow returns:

- bootloader hash
- device attestation public key
- device attestation certificate
- root public key identifier
- challenge signature

The firmware hashes the host challenge with SHA-256 before asking the secure chip to sign it. The bootloader hash itself is persisted in memory, with a fallback to a computed value if no dedicated attestation hash has been stored.

Sources:

- [`attestation.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/attestation.rs#L7)
- [`memory.c`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/memory/memory.c#L650)

## Device Management Features

Beyond pure signing, the firmware API exposes operational flows for:

- device name changes
- SD card insertion checks and backup listing
- password changes and mnemonic display
- electrum encryption key derivation
- root fingerprint retrieval
- Bluetooth state and pairing helpers
- factory reset and restore workflows

These all route through the same protobuf dispatcher in `hww/api.rs`, which makes that file the best place to assess feature-level blast radius before changing request schemas.
