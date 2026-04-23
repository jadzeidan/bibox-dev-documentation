# Architecture

This chapter explains how the repositories fit together technically. Use it before:

- changing protobuf messages
- extending a signing flow
- modifying the pairing or upgrade pipeline
- moving logic between app, libraries, and device code

## Architectural Center Of Gravity

The firmware defines the real protocol and security behavior.

- App and library code mostly orchestrate, adapt, and present device operations.
- The bridge is a transport shim, not a policy engine.
- The recovery utility is a format consumer, not a device peer.

That means firmware changes often fan out into the Go API, Rust API, app device wrappers, and sometimes the browser bridge.

