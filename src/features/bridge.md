# Bridge Features

`bitbox-bridge` exists for one job: safely connect browser code to a local BitBox device when direct HID access is unavailable or undesirable.

## What The Bridge Exposes

The daemon binds to `127.0.0.1` by default and serves:

- `GET /`
- `GET /api/info`
- `GET /api/v1/devices`
- `GET` and `WS /api/v1/socket/:path`

The device list endpoint advertises currently visible HID devices. The socket endpoint upgrades into a WebSocket and forwards framed U2F payloads to exactly one acquired HID device path.

Sources:

- [`bitbox-bridge/src/main.rs`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/main.rs#L90)
- [`bitbox-bridge/src/web.rs`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/web.rs#L487)

## Transport And Framing

The bridge does not invent a new wallet protocol. Instead it:

1. accepts a browser WebSocket connection
2. translates WebSocket messages into U2F HID frames
3. forwards those frames to the HID device
4. returns device replies through the same framing layer

The `u2fframing` crate documents the maximal payload size as `7609` bytes, derived from HID framing limits.

Source:

- [`u2fframing/src/lib.rs`](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/u2fframing/src/lib.rs#L30)

## Security Controls

The bridge is conservative by design:

- only loopback virtual hosts are accepted
- only localhost origins are automatically accepted
- a curated allowlist includes selected external domains and browser extension schemes
- non-whitelisted origins trigger an interactive approval flow
- device acquisition is exclusive, so one active WebSocket owns the HID path until release

```mermaid
flowchart TD
    Request["Browser request"] --> HostCheck{"Host is localhost?"}
    HostCheck -- no --> Reject["Reject"]
    HostCheck -- yes --> OriginCheck{"Origin whitelisted?"}
    OriginCheck -- yes --> Acquire["Acquire HID device"]
    OriginCheck -- no --> Prompt["Prompt local user"]
    Prompt --> Approved{"Approved?"}
    Approved -- no --> Reject
    Approved -- yes --> Acquire
```

Sources:

- [`web.rs` host and origin checks](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/web.rs#L47)
- [`web.rs` confirmation routes](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/web.rs#L308)
- [`usb.rs` acquisition state](https://github.com/BitBoxSwiss/bitbox-bridge/blob/63385207a0fb37f9bd7f0ff351214981a9b76d75/bitbox-bridge/src/usb.rs#L27)

## Integration Boundaries

The bridge is intentionally low level:

- it does not understand Bitcoin, Ethereum, or Cardano payload semantics
- it does not persist pairing state itself
- it does not replace the firmware or library state machines

That means browser apps still need a higher-level SDK such as the WASM output from `bitbox-api-rs`.

