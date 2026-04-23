# Source Revisions

This book describes the repositories as analyzed on **2026-04-23** in the local workspace. The documentation text is based on the checked-out `master` branches; stable tags are listed so you can map the analysis back to released artifacts.

| Repository | Role | Analyzed commit | Last commit date | Latest stable tag or release ref seen |
| --- | --- | --- | --- | --- |
| `bitbox02-firmware` | Device bootloader, firmware, simulator, tooling | `c9d6ce651dee99d5a6ca369dd0683bd16edeaf86` | 2026-04-23 | `firmware/v9.26.1` |
| `bitbox-wallet-app` | Desktop, mobile, and web companion app | `2725ecb58b392ad72b4e95e9a9d559d65b1deb0e` | 2026-04-23 | `v4.50.1` (`v4.51.0-rc1` is newer but prerelease) |
| `bitbox02-api-go` | Go client and command-line samples | `d546462995df776050c7d9180d84f7fb9884f516` | 2026-04-20 | no tag found in the analyzed clone |
| `bitbox-api-rs` | Rust client, WASM bindings, examples | `91321e3bf77c850399657778a33c7eed8127da68` | 2026-04-20 | `v0.12.0` |
| `bitbox-bridge` | Local browser bridge daemon | `63385207a0fb37f9bd7f0ff351214981a9b76d75` | 2024-09-04 | `v1.6.1` |
| `bitbox02-backup-recovery` | Offline backup decoding utility | `4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6` | 2023-08-16 | no tag found in the analyzed clone |

## How To Use These Revisions

- Treat the commit SHAs above as the source of truth for code references in this book.
- Treat the tag column as release guidance, not as the content boundary of this book.
- When behavior differs between current `master` and the latest stable tag, this book prefers the checked-out code path and calls out release tags only when they are relevant to packaging or compatibility.

## Repository Links

- Firmware: <https://github.com/BitBoxSwiss/bitbox02-firmware/tree/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86>
- App: <https://github.com/BitBoxSwiss/bitbox-wallet-app/tree/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e>
- Go API: <https://github.com/BitBoxSwiss/bitbox02-api-go/tree/d546462995df776050c7d9180d84f7fb9884f516>
- Rust API: <https://github.com/BitBoxSwiss/bitbox-api-rs/tree/91321e3bf77c850399657778a33c7eed8127da68>
- Bridge: <https://github.com/BitBoxSwiss/bitbox-bridge/tree/63385207a0fb37f9bd7f0ff351214981a9b76d75>
- Backup recovery: <https://github.com/BitBoxSwiss/bitbox02-backup-recovery/tree/4c8c9775d1e7bb56f6e4b117ddf9828d1e5a6bd6>

