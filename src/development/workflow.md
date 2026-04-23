# Workflow And Standards

## Branch And CI Shape

All analyzed repositories used `master` as the checked-out default branch in this workspace. Each repo also ships GitHub Actions workflows that enforce a specific kind of discipline:

- firmware: shared CI workflows, multiple release tags, and build matrix targets
- app: lint, Go tests, web tests, desktop and mobile builds, Playwright, Appium, and simulator-backed tests
- Go API: lint, `go test ./...`, and `go build ./...`
- Rust API: stable and beta checks, WASM and sandbox coverage
- bridge: `cargo check`, `cargo fmt`, `cargo clippy`, `cargo test`, and release packaging

The simplest contributor rule is: **follow the existing CI split instead of inventing a new one**.

## Generated Code And Vendor Policy

Generated artifacts are part of normal development in this ecosystem:

- firmware protobuf outputs and Rust C bindings
- app vendored Go dependencies
- recovery utility protobuf JavaScript
- Rust WASM packaging output

Before deleting or reformatting generated files, verify whether the repository expects them to be committed.

## Language-Level Expectations

- C and Rust in firmware are both tested and built in CI; avoid changes that only compile in one half of the repo.
- Go code is linted with `golangci-lint`.
- Rust code is formatted and clippy-clean in the bridge and Rust API repos.
- Web frontend code is linted and tested separately from the Go backend.

## Cross-Repo Compatibility Work

If you change any of these, expect follow-up work in multiple repositories:

- protobuf schema
- pairing semantics
- bootloader container or version rules
- coin feature availability checks
- backup message format

Document those cross-repo changes in your PR description; the coupling is real, even when CI only fails in one repository first.

