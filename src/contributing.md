# Contributing

This guidance is inferred from the repositories' build scripts, CI pipelines, and code structure.

## General Expectations

- keep changes close to the layer that owns the behavior
- update generated code when the repository expects generated artifacts to be committed
- run the repo's native lint and test commands before opening a PR
- include cross-repo notes when a protocol or schema change affects multiple consumers

## Firmware Contributions

- verify both C and Rust sides still build
- prefer simulator and unit coverage for protocol changes
- document security implications in the PR when touching pairing, signing, keystore, backup, or bootloader code

## App Contributions

- backend changes often require a matching frontend API adjustment
- UI changes that depend on device prompts should be checked against the globally mounted BitBox02 wizard
- package-specific work should be validated in the relevant shell target, not only in the web UI

## Library Contributions

- treat the Go and Rust libraries as public APIs
- maintain compatibility with current firmware behavior
- add or update example code when changing user-facing methods

## Bridge Contributions

- do not weaken loopback or origin policy casually
- prefer explicit review for any change that expands who can reach the daemon or how it approves origins

## What Makes A Good PR Here

- concise explanation of the behavior change
- direct mention of affected repos if the change spans the ecosystem
- proof of test coverage or manual validation
- explicit security note when relevant

