# Testing

The BitBox repositories use different test styles, but together they cover protocol behavior, UI flows, packaging, and browser-facing integration.

## Firmware

Main test commands from the Makefile:

```sh
make run-unit-tests
make run-rust-unit-tests
make coverage
make run-valgrind-on-unit-tests
```

Observations from the codebase:

- C and Rust tests are both first-class.
- Rust unit tests are forced to a single thread because of shared mocked state.
- simulator builds are a practical adjunct to tests when you need host-side integration validation.

Sources:

- [`Makefile`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/Makefile#L86)
- [`ci.yml`](https://github.com/BitBoxSwiss/bitbox02-firmware/blob/c9d6ce651dee99d5a6ca369dd0683bd16edeaf86/.github/workflows/ci.yml)

## BitBoxApp

The app has the broadest test surface:

- Go backend tests
- frontend JS tests
- Playwright end-to-end tests
- Android build and Appium mobile E2E
- Qt, macOS, iOS, Windows, and simulator-driven checks in CI

Useful local commands:

```sh
make webtest
make webe2etest
make mobilee2etest
make ci
```

Source:

- [`Makefile`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/Makefile)
- [`ci.yml`](https://github.com/BitBoxSwiss/bitbox-wallet-app/blob/2725ecb58b392ad72b4e95e9a9d559d65b1deb0e/.github/workflows/ci.yml)

## Go API

CI expectations are minimal and clear:

```sh
go test ./... -v
go build ./...
```

There is also real value in running the sample commands against hardware or a simulator when touching pairing or signing behavior.

## Rust API

Local loops:

```sh
cargo test
make wasm
make run-sandbox
```

The repository also contains dedicated tests for BTC PSBT and ETH signing behavior, which is useful when validating compatibility after firmware changes.

## Bridge

The bridge follows a typical Rust quality gate:

```sh
cargo check
cargo fmt --all -- --check
cargo clippy -- -D warnings
cargo test
```

Because the bridge is transport-oriented, manual browser smoke tests are still important after changes to origin policy or WebSocket behavior.

## Backup Recovery

This repo has no formal test suite in the analyzed state. The practical validation loop is:

```sh
npm run generate-msg
npm run bundle
```

Then manually load `backup.html` with a known-good backup file in an offline environment.

