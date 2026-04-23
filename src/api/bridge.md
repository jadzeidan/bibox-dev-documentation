# Bridge API

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | landing page and quick status |
| `GET` | `/api/info` | bridge information |
| `GET` | `/api/v1/devices` | current device list |
| `GET` / `WS` | `/api/v1/socket/:path` | acquire a specific device path and relay framed traffic |

Source:

- [`bitbox-bridge/src/web.rs`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/web.rs#L487)

## Trust Model

Before relying on the bridge API, internalize these constraints:

- it is only meant for loopback access
- virtual hosts must be `localhost` or `127.0.0.1`
- non-whitelisted origins are challenged locally
- device acquisition is exclusive

Those choices are part of the API contract, not incidental implementation details.

## Consumer Guidance

- Use `bitbox-api-rs` WASM if you want a higher-level browser SDK.
- Use direct bridge WebSocket traffic only if you are prepared to speak the framing protocol correctly.
- Expect transport errors when another process has already acquired the device.

