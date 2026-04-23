# System Overview

The BitBox stack has two main integration topologies:

- a native topology where an app or SDK talks directly to the device over HID
- a browser topology where the client uses WebHID or falls back to `bitbox-bridge`

## Native Topology

```mermaid
flowchart LR
    UI["BitBoxApp UI Or External App"] --> Host["Go Or Rust Host Library"]
    Host --> HID["U2F HID transport"]
    HID --> Device["BitBox02 firmware"]
    Device --> Secure["Secure chip / persistent memory"]
    Device --> SD["SD backup files"]
```

## Browser Topology

```mermaid
flowchart LR
    Dapp["Browser wallet or dapp"] --> Wasm["bitbox-api-rs WASM"]
    Wasm --> WebHID["WebHID"]
    Wasm --> Bridge["bitbox-bridge"]
    Bridge --> HID["U2F HID framing"]
    WebHID --> Device["BitBox02 firmware"]
    HID --> Device
```

## Primary Cross-Repository Flows

### Pairing

1. Firmware advertises a Noise-based secure channel and device info.
2. The host library creates or loads a static host key.
3. Host and device derive a pairing code from the channel hash.
4. The user confirms the code.
5. The host persists trust material and moves the session into the paired state.

### Signing

1. The app or external integration prepares a coin-specific request.
2. The host library encodes it as protobuf and wraps it in the encrypted transport.
3. The firmware validates state, keypaths, metadata, and often streamed auxiliary data.
4. The device shows an approval flow.
5. The firmware returns signatures or follow-up requests.

### Upgrades

1. The app or external updater talks to the bootloader client.
2. The bootloader erases, writes, and validates the signed firmware container.
3. The app may chain intermediate upgrades depending on device state and bundled assets.

## Design Consequences

- The firmware is allowed to reject host assumptions late in the flow. Host code must treat device errors as normal protocol outcomes, not exceptional transport failures.
- The app backend is intentionally more stateful than the frontend, because device state and sync state need stable ownership across desktop, web, and mobile shells.
- The library repositories are the cleanest reference for external integrations because they distill the protocol without the app's business logic.

