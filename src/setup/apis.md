# API And Library Setup

## Go API

`bitbox02-api-go` is straightforward to build:

```sh
go test ./... -v
go build ./...
```

Useful sample commands live under `cmd/`, including:

- `cmd/playground`
- `cmd/bootloader`
- `cmd/miniscript`
- `cmd/paymentrequest`
- `cmd/bluetooth_upgrade`

The CI workflow uses Go `^1.24`.

## Rust API

Common Rust library commands:

```sh
cargo test
cargo build
```

The repository Makefile adds curated examples and WASM packaging:

```sh
make example-btc-psbt
make example-eth
make example-cardano
make example-simulator
make wasm
make run-sandbox
```

`make wasm` runs `wasm-pack build --release --features=wasm` and then adjusts the package metadata and bundled `webhid.js`.

Source:

- [`bitbox-api-rs/Makefile`](https://github.com/BitBoxSwiss/bitbox-api-rs/blob/91321e3bf77c850399657778a33c7eed8127da68/Makefile)

