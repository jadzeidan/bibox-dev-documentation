# API And Library Features

The Go and Rust libraries implement the same host-side ideas: talk to the bootloader or firmware, run the pairing handshake, keep host trust material, and expose ergonomic signing methods.

## `bitbox02-api-go`

The Go client is the reference host implementation used by BitBoxApp. It contains:

- bootloader client methods for version queries, hash queries, upgrade flags, and signed firmware flashing
- firmware client methods for pairing, device info, backup and restore, mnemonic display, root fingerprint, Bitcoin, Ethereum, Cardano, and BIP85
- U2F HID and USART communication backends
- executable examples in `cmd/*`

### Pairing And Capability Gating

The pairing implementation hardcodes the Noise prologue `Noise_XX_25519_ChaChaPoly_SHA256`, persists the host static key through a config interface, and uses `ChannelHashVerify(true)` to store trust after the user confirms the code.

The library also gates feature availability from firmware version and product metadata through helpers such as:

- `SupportsETH(chainID uint64)`
- `SupportsERC20(contractAddress string)`
- `SupportsBluetooth()`
- `SupportsLTC()`

Sources:

- [`api/firmware/device.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/device.go#L358)
- [`api/firmware/pairing.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/api/firmware/pairing.go#L52)

### Example: Minimal Go Session

Trimmed from `cmd/playground/main.go`:

```go
comm := u2fhid.NewCommunication(hiddevice.New(hidDevice), bitboxCMD)
device := firmware.NewDevice(nil, nil, &mocks.Config{}, comm, &mocks.Logger{})
errpanic(device.Init())
device.ChannelHashVerify(true)

rootFingerprint, err := device.RootFingerprint()
errpanic(err)

sig, err := device.ETHSignEIP1559(
    1,
    []uint32{44 + HARDENED, 60 + HARDENED, 0 + HARDENED, 0, 0},
    1,
    maxPriorityFeePerGas,
    maxFeePerGas,
    21000,
    recipient,
    value,
    nil,
    messages.ETHAddressCase_ETH_ADDRESS_CASE_MIXED,
    nil,
)
```

Source: [`cmd/playground/main.go`](https://github.com/BitBoxSwiss/bitbox02-api-go/blob/d546462995df776050c7d9180d84f7fb9884f516/cmd/playground/main.go#L185)

## `bitbox-api-rs`

The Rust library mirrors the device model more explicitly through three types:

- `BitBox<R>`: a transport-bound but not yet paired device
- `PairingBitBox<R>`: a device in pairing confirmation state
- `PairedBitBox<R>`: a device ready for protobuf queries

The public API already exposes:

- device info, root fingerprint, mnemonic display, restore, password change, and BIP85
- Bitcoin xpubs, addresses, script-config registration, PSBT signing, and message signing
- Ethereum xpubs, addresses, legacy and EIP-1559 transaction signing, message signing, and typed-message signing
- Cardano xpubs, addresses, and transaction signing

### WASM Features

The WASM layer exports JavaScript-friendly wrappers and can connect through:

- WebHID
- the bridge
- an auto-selection helper that prefers WebHID and falls back to bridge behavior

It also maps firmware and user-abort errors into JS-friendly error objects and exposes an `isUserAbort()` helper for consumer code.

Sources:

- [`src/lib.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/src/lib.rs#L70)
- [`src/wasm/mod.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/src/wasm/mod.rs#L94)
- [`src/wasm/connect.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/src/wasm/connect.rs#L82)

### Example: Rust Pairing And PSBT Signing

Trimmed from `examples/btc_sign_psbt.rs`:

```rust
let d = bitbox_api::BitBox::<R>::from_hid_device(
    bitbox_api::usb::get_any_bitbox02().unwrap(),
    Box::new(bitbox_api::NoiseConfigNoCache {}),
)
.await
.unwrap();

let pairing_device = d.unlock_and_pair().await.unwrap();
if let Some(pairing_code) = pairing_device.get_pairing_code().as_ref() {
    println!("Pairing code\n{pairing_code}");
}
let paired = pairing_device.wait_confirm().await.unwrap();
paired
    .btc_sign_psbt(
        pb::BtcCoin::Tbtc,
        psbt,
        None,
        pb::btc_sign_init_request::FormatUnit::Default,
    )
    .await
    .unwrap();
```

Source: [`examples/btc_sign_psbt.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/examples/btc_sign_psbt.rs#L8)

### Example: Rust Ethereum Signing

Trimmed from `examples/eth.rs`:

```rust
let bitbox = bitbox_api::BitBox::<R>::from_hid_device(
    bitbox_api::usb::get_any_bitbox02().unwrap(),
    Box::new(bitbox_api::NoiseConfigNoCache {}),
)
.await
.unwrap();
let pairing_bitbox = bitbox.unlock_and_pair().await.unwrap();
let paired_bitbox = pairing_bitbox.wait_confirm().await.unwrap();

let signature = paired_bitbox
    .eth_sign_1559_transaction(
        &"m/44'/60'/0'/0/0".try_into().unwrap(),
        &raw_tx.as_slice().try_into().unwrap(),
        None,
    )
    .await
    .unwrap();
```

Source: [`examples/eth.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/examples/eth.rs#L53)

## Shared Integration Observations

- The Go library is the most complete reference for bootloader operations and app-facing device management.
- The Rust library is the cleanest integration surface for non-app consumers, especially if they need WASM output.
- Both libraries inherit firmware constraints instead of redefining them. If a feature is missing in the firmware state machine or protobuf schema, neither library can safely paper over it.
- Typed-message and large-payload support is implemented as request-response streaming, not as one monolithic RPC payload.

