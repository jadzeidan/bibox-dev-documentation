# BitBoxApp Setup

## Install Development Tools

The app Makefile provides a convenience target:

```sh
make envinit
```

That installs:

- `golangci-lint`
- `mockery`
- `moq`
- `goimports`
- a patched `gomobile` flow via `make gomobileinit`

Source:

- [`Makefile`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/Makefile#L11)

## Run The Backend

The default developer entrypoint is:

```sh
make servewallet
```

Useful variants from the Makefile:

```sh
make servewallet-mainnet
make servewallet-regtest
make servewallet-prodservers
make servewallet-mainnet-prodservers
make servewallet-simulator
```

`servewallet` runs `go run -mod=vendor` against `cmd/servewallet`, so the vendored dependency tree is part of the expected workflow.

## Build And Run The Web Frontend

```sh
make buildweb
make webdev
make weblint
make webtest
make webe2etest
```

The frontend lives in `frontends/web`, uses npm, and is built with Vite.

## Desktop And Mobile Builds

Desktop targets:

```sh
make qt-linux
make qt-osx
make qt-windows
```

Mobile targets:

```sh
make android
make android-assemble-release
make ios
make mobilee2etest
```

The web bundle is a prerequisite for the Qt builds, which is why the Makefile invokes `make buildweb` first.

