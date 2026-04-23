# Features

This chapter catalogs the major capabilities exposed across the BitBox repositories and points to the implementation layers behind them.

## Feature Matrix

| Capability | Firmware | BitBoxApp | Go API | Rust API | Bridge | Backup recovery |
| --- | --- | --- | --- | --- | --- | --- |
| Secure boot and signed upgrades | yes | upgrade orchestration | bootloader client | no | no | no |
| Pairing with Noise and pairing code | yes | yes | yes | yes | transport only | no |
| Device attestation | yes | yes | yes | exposed through generic API surface | indirect | no |
| Bitcoin signing | yes | yes | yes | yes | transport only | no |
| Ethereum and ERC-20 signing | yes | yes | yes | yes | transport only | no |
| Cardano signing | yes | not surfaced in analyzed app | yes | yes | transport only | no |
| BIP85 derived mnemonics | yes | yes | yes | yes | transport only | no |
| SD-card backups and restore | yes | yes | yes | generic device methods | no | partial decode only |
| Browser wallet integration | firmware transport only | no | no | WASM path | yes | no |
| Offline mnemonic reconstruction from backup file | backup producer | no | no | no | no | yes |

## Recommended Reading By Task

- Extending device behavior: [Firmware Features](firmware.md)
- Extending user-visible wallet behavior: [BitBoxApp Features](app.md)
- Building an external integration: [API And Library Features](apis.md) and [Bridge Features](bridge.md)
- Understanding backup data handling: [Backup Recovery Features](backup-recovery.md)

