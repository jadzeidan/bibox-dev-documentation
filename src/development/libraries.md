# Library And Bridge Development

## Go API Development

When changing `bitbox02-api-go`:

- keep `api/firmware` and `api/bootloader` clearly separated
- treat `communication/u2fhid` as transport plumbing, not business logic
- update sample commands when public methods change
- remember that BitBoxApp consumes this library directly

## Rust API Development

When changing `bitbox-api-rs`:

- preserve the staged `BitBox -> PairingBitBox -> PairedBitBox` model unless you are intentionally redesigning the public API
- keep native Rust and WASM APIs aligned
- run both normal tests and the sandbox or WASM workflow when you touch bindings

## Bridge Development

The bridge should remain transport-focused. Avoid pushing wallet-specific interpretation into it. Good bridge changes usually fall into one of these categories:

- HID discovery and acquisition behavior
- framing fixes
- origin or host policy
- packaging and installation improvements

If you need richer browser-side wallet semantics, prefer evolving the WASM SDK rather than the bridge daemon.

