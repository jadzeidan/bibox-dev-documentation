# Go API

## Main Packages

- `api/firmware`
- `api/bootloader`
- `communication/u2fhid`
- `communication/usart`

## Device Construction

The common direct-HID path is:

1. enumerate HID devices
2. create a `u2fhid.Communication`
3. create a `firmware.Device`
4. call `Init()`
5. complete pairing or trust verification

## Public Firmware Features

The analyzed code exposes methods for:

- device info and status
- attestation
- root fingerprint
- mnemonic display and restore
- password changes
- BIP85
- BTC xpubs, addresses, signing, and message signing
- ETH xpubs, addresses, transactions, messages, and typed messages
- Cardano xpubs, addresses, and transaction signing

## Example: Typed Ethereum Signing Support

The Go library parses EIP-712 JSON into the protobuf representation expected by the firmware. The `ETHSignTypedMessage` path in `api/firmware/eth.go` contains:

- type parsing for arrays, bytes, integers, booleans, addresses, strings, and structs
- value encoding
- a streaming path for large string fields

Source:

- [`api/firmware/eth.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/eth.go#L698)

## Bootloader Upgrade Notes

The Go bootloader client is also the most concrete documentation of the upgrade container format from the host perspective. `FlashSignedFirmware` validates product magic and writes data in chunks, which is why app-side upgrade code delegates to this library instead of reimplementing the transport.

