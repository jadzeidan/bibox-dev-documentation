# Firmware Development

## Work In The Smallest Viable Layer

Because the firmware repo mixes C and Rust, the right edit location matters:

- use C for startup, linker-adjacent, bootloader, MCU, USB, or hardware-driver work
- use Rust for wallet workflows, request dispatch, signing, backup, pairing, and most stateful logic

## Useful Local Loops

- simulator loop: `make simulator` and `make run-simulator`
- host-side C tests: `make run-unit-tests`
- Rust unit tests: `make run-rust-unit-tests`
- static Rust checks: `make run-rust-clippy`
- debug session: `make jlink-gdb-server` plus `make run-debug`

## Adding A Firmware API Feature

A typical change touches several layers:

1. extend the protobuf schema or request enum
2. add request gating in `hww/api.rs`
3. implement the workflow in the relevant module
4. update host libraries to encode or decode the new request
5. add simulator or unit coverage

Start by tracing an existing adjacent feature rather than designing a new path from scratch.

## Product Variants

Be careful with product and network assumptions:

- multi vs BTC-only
- classic BitBox02 vs Nova-related product strings
- bootloader vs firmware mode

The repo ships separate build targets and bootloader variants for those combinations, and the host-side repositories rely on that distinction.

