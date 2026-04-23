# Bridge Setup

The bridge is a Cargo workspace. On Linux, install `libudev-dev` first.

## Build And Test

```sh
cargo check
cargo test
cargo build --release
```

These match the checks run in CI.

## Run Locally

The analyzed code binds to `127.0.0.1` on port `8178` by default. A normal development loop is:

```sh
cargo run -p bitbox-bridge
```

Then inspect:

- `http://127.0.0.1:8178/`
- `http://127.0.0.1:8178/api/info`
- `http://127.0.0.1:8178/api/v1/devices`

If your consumer is a browser app, test the WebSocket upgrade path after you confirm origin policy behavior.

