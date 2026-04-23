# Rust API

## Main Native Types

The public model in `src/lib.rs` is intentionally staged:

- `BitBox<R>` for a connected device
- `PairingBitBox<R>` while user confirmation may still be required
- `PairedBitBox<R>` for post-pair operations

That split helps consumers avoid calling signing methods before the pairing flow has completed.

## Main Method Families

### General

- `device_info()`
- `root_fingerprint()`
- `show_mnemonic()`
- `restore_from_mnemonic()`
- `change_password()`
- `bip85_app_bip39()`

### Bitcoin

- `btc_xpub`
- `btc_xpubs`
- `btc_address`
- `btc_sign_psbt`
- `btc_sign_message`
- script-config registration helpers

### Ethereum

- `eth_xpub`
- `eth_address`
- `eth_sign_transaction`
- `eth_sign_1559_transaction`
- `eth_sign_message`
- `eth_sign_typed_message`

### Cardano

- `cardano_xpubs`
- `cardano_address`
- `cardano_sign_transaction`

## WASM Export Surface

The WASM layer exports JS-facing names such as:

- `bitbox02ConnectWebHID`
- `bitbox02ConnectBridge`
- `bitbox02ConnectAuto`
- `unlockAndPair`
- `getPairingCode`
- `waitConfirm`
- `btcSignPSBT`
- `ethSign1559Transaction`
- `cardanoSignTransaction`
- `isUserAbort`

Source:

- [`src/wasm/connect.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/src/wasm/connect.rs#L82)
- [`src/wasm/mod.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/src/wasm/mod.rs#L151)

## Runtime Abstraction

The crate abstracts runtime execution so consumers are not forced into a single async runtime model. There is a default runtime and optional Tokio-oriented usage, which is why many examples are parameterized over `R: Runtime`.

Source:

- [`src/runtime.rs`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/src/runtime.rs)

