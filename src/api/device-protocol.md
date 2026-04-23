# Device Protocol

## Two Distinct Protocol Layers

The BitBox device exposes two different host-facing protocols:

### 1. Bootloader command protocol

Used for:

- version queries
- hash queries
- flashing signed firmware containers
- erase and reboot
- hardware-type or secure-chip inspection

This protocol is implemented on the host side in `bitbox02-api-go/api/bootloader/device.go`.

### 2. Firmware hardware-wallet protocol

Used for:

- pairing
- device info
- xpub and address derivation
- transaction and message signing
- backup and restore
- attestation

This protocol is encoded as protobuf messages and wrapped in a Noise-secured session.

## Pairing Sequence

- transport comes up over U2F HID or a compatible link
- host and device run Noise XX
- host may have to confirm the displayed pairing code
- the host persists the device static key after `ChannelHashVerify(true)`
- future sessions can skip the user-confirm step if the trust state already exists

The Go client comments summarize the status model around this flow, including the unpaired state transition.

Source:

- [`api/firmware/device.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/device.go#L260)
- [`api/firmware/pairing.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/pairing.go#L135)

## Bootloader Method Surface

The Go bootloader client exposes methods and helpers for:

- `Versions()`
- `Hashes()`
- `SetShowFirmwareHash(...)`
- `Reboot()`
- `RotateScreen()`
- `FlashSignedFirmware(...)`
- erased-state detection
- product-magic validation when parsing signed firmware containers

Source:

- [`api/bootloader/device.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/bootloader/device.go#L119)

## Firmware Request Families

The firmware request dispatcher in `hww/api.rs` shows the main request families:

- device info and system actions
- backup and SD card management
- password and mnemonic management
- Bitcoin
- Ethereum
- Cardano
- BIP85
- Bluetooth
- Electrum encryption key derivation

This is the cleanest place to identify whether a feature is a protocol concern or only an app concern.

Source:

- [`hww/api.rs`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/src/rust/bitbox02-rust/src/hww/api.rs#L136)

## Streaming Patterns

Not all operations are one request followed by one response.

- Bitcoin signing uses repeated `BtcSignNextResponse` messages.
- Ethereum typed-message signing requests additional values and chunks as needed.
- Backup restore and other long-running workflows may depend on firmware state transitions between messages.

Model your integration as a session, not as a bag of independent stateless RPCs.

